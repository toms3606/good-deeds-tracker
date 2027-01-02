import { lookup } from 'node:dns';
import { get } from 'node:https';
import type { IncomingMessage } from 'node:http';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { createBrotliDecompress, createGunzip } from 'node:zlib';

// Reads the public details of one event page that a person asked to add, the way a link preview does.
// GET /api/event?url=https://... answers with the fields of EventDetails.

interface EventDetails {
  title: string;
  description: string;
  /** As the page gives it: a date, or a date and time. */
  start: string;
  end: string;
  place: string;
}

const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 4;
const TIMEOUT_MS = 8000;
const USER_AGENT = 'GoodDeedsTracker/1.0 (+https://gooddeedstracker.com)';

// Idealist's terms don't allow automated reading. People can still save the link itself.
const NOT_READ = ['idealist.org'];

// Addresses that are not on the public internet, so this can't be used to reach private systems.
const PRIVATE = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) PRIVATE.addSubnet(net, bits, 'ipv4');

/** Only IPv4 is used, which every public site has and which is simplest to check. */
const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { family: 4, all: true }, (error, addresses) => {
    if (error) return callback(error, '', 4);
    if (!addresses.length || addresses.some((a) => PRIVATE.check(a.address, 'ipv4'))) {
      return callback(new Error('Address not allowed'), '', 4);
    }
    if (options.all) callback(null, addresses);
    else callback(null, addresses[0].address, 4);
  });
};

/** The address to read, or null when it isn't an ordinary public web page. */
export const pageUrl = (value: string): URL | null => {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol === 'http:') url.protocol = 'https:';
  const host = url.hostname;
  if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
  if (isIP(host.replace(/^\[|\]$/g, '')) || !host.includes('.')) return null;
  if (NOT_READ.some((site) => host === site || host.endsWith(`.${site}`))) return null;
  return url;
};

const request = (url: URL, signal: AbortSignal) =>
  new Promise<IncomingMessage>((resolve, reject) => {
    get(url, {
      lookup: publicLookup,
      signal,
      headers: { 'user-agent': USER_AGENT, accept: 'text/html', 'accept-encoding': 'gzip, br' },
    }, resolve).on('error', reject);
  });

const readPage = async (start: URL): Promise<string> => {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = start;
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const response = await request(url, signal);
    const { statusCode = 0, headers } = response;
    if (statusCode >= 300 && statusCode < 400 && headers.location) {
      response.destroy();
      const next = pageUrl(new URL(headers.location, url).href);
      if (!next) throw new Error('Redirect not allowed');
      url = next;
      continue;
    }
    if (statusCode !== 200 || !/html/.test(headers['content-type'] ?? '')) {
      response.destroy();
      throw new Error(`Page answered ${statusCode}`);
    }
    const encoding = headers['content-encoding'];
    const unpack = encoding === 'gzip' ? createGunzip() : encoding === 'br' ? createBrotliDecompress() : null;
    if (unpack) response.on('error', (e) => unpack.destroy(e));
    const body = unpack ? response.pipe(unpack) : response;
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of body) {
      chunks.push(chunk);
      size += chunk.length;
      if (size > MAX_BYTES) break; // what we need is near the top
    }
    response.destroy();
    return Buffer.concat(chunks).toString('utf8');
  }
  throw new Error('Too many redirects');
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘' };

const clean = (value: unknown, max = 200): string =>
  (typeof value === 'string' ? value : '')
    .replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (all, hex, dec, name) => {
      if (name) return ENTITIES[name.toLowerCase()] ?? all;
      const code = hex ? parseInt(hex, 16) : Number(dec);
      return code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

/** Plain text from a description, which may hold HTML. Tags can be written as entities, so they go after decoding too. */
const summary = (value: unknown): string => {
  const noTags = (text: string) => text.replace(/<[^>]*>/g, ' ');
  const text = clean(noTags(clean(noTags(typeof value === 'string' ? value : ''), 5000)), 5000);
  return text.length > 500 ? `${text.slice(0, 500).replace(/\s+\S*$/, '')}…` : text;
};

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;

/** Finds the first schema.org event in a page's structured data. */
const findEvent = (value: unknown, depth = 0): Json | null => {
  if (!isObject(value) || depth > 6) return null;
  const types = [value['@type']].flat();
  if (types.some((t) => typeof t === 'string' && /Event$/.test(t)) && value.startDate) return value;
  for (const child of Object.values(value)) {
    const found = findEvent(child, depth + 1);
    if (found) return found;
  }
  return null;
};

const placeOf = (location: unknown): string => {
  const place = [location].flat()[0];
  if (typeof place === 'string') return clean(place);
  if (!isObject(place) || place['@type'] === 'VirtualLocation') return '';
  const address = place.address;
  const parts = isObject(address)
    ? [address.streetAddress, address.addressLocality, address.addressRegion, address.postalCode]
    : [address];
  const [name, first, ...rest] = [place.name, ...parts].map((p) => clean(p));
  // Some sites repeat the town and state inside the street address.
  const added = rest.filter((p) => !first.includes(`, ${p}`) && !first.endsWith(` ${p}`));
  return [...new Set([name, first, ...added].filter(Boolean))].join(', ').slice(0, 300);
};

const dateOf = (value: unknown): string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.test(value) ? value : '';

const metaTags = (html: string): Record<string, string> => {
  const found: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\s[^>]{1,2000}>/gi)) {
    const name = /\s(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    const content = /\scontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    if (name && content) found[name] ??= content[1] ?? content[2];
  }
  return found;
};

export const readDetails = (html: string): EventDetails => {
  const meta = metaTags(html);
  const metaDescription = meta['og:description'] || meta.description;
  for (const [, json] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const event = findEvent(JSON.parse(json));
      if (event && clean(event.name)) {
        return {
          title: clean(event.name),
          description: summary(event.description || metaDescription),
          start: dateOf(event.startDate),
          end: dateOf(event.endDate),
          place: placeOf(event.location),
        };
      }
    } catch {
      // Some pages have broken structured data. The title below still works.
    }
  }
  let title = clean(meta['og:title'] || /<title[^>]*>([^<]*)/i.exec(html)?.[1]);
  const site = clean(meta['og:site_name']);
  for (const mark of [' - ', ' | ', ' – ']) {
    if (site && title.endsWith(mark + site)) title = title.slice(0, -(mark + site).length);
  }
  return { title, description: summary(metaDescription), start: '', end: '', place: '' };
};

export async function GET(req: Request): Promise<Response> {
  const url = pageUrl(new URL(req.url, 'https://gooddeedstracker.com').searchParams.get('url') ?? '');
  if (!url) return Response.json({ error: 'That page can’t be read' }, { status: 400 });
  try {
    const details = readDetails(await readPage(url));
    if (!details.title) throw new Error('No title');
    return Response.json(details, { headers: { 'cache-control': 'public, s-maxage=3600' } });
  } catch {
    return Response.json({ error: 'That page can’t be read' }, { status: 502 });
  }
}
