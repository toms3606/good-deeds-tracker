// Upcoming volunteer events in national parks, from the National Park Service's free data service.
// GET /api/opportunities answers with every event in the next three months. The browser works out which are near.
// Needs NPS_API_KEY, a free key from https://www.nps.gov/subjects/developer/get-started.htm

interface Opportunity {
  id: string;
  title: string;
  organization: string;
  description: string;
  /** Upcoming days, as yyyy-MM-dd, soonest first. */
  dates: string[];
  time: string;
  place: string;
  latitude: number;
  longitude: number;
  url: string;
  /** True when the link is where people sign up. */
  signUp: boolean;
}

const API = 'https://developer.nps.gov/api/v1';
const PAGE_SIZE = 100;
const MAX_PAGES = 5;
const DAYS_AHEAD = 90;

type Json = Record<string, unknown>;
const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/** Parks also label some things to attend as volunteer events. Their titles give them away, unless they also name the help. */
const TO_ATTEND = /\b(open house|workshop|demonstrations?|demos?|tours?|talk|concert|dance|garrison life)\b/i;
const TO_HELP = /\b(volunteers?|volunteering|workday|service|stewardship|clean-?\s?ups?|litter|restoration|count|trail maintenance)\b/i;
export const isHelping = (title: string): boolean => !TO_ATTEND.test(title) || TO_HELP.test(title);

const plain = (value: unknown, max: number): string => {
  const words = text(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&(?:rsquo|#39|apos);/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return words.length > max ? `${words.slice(0, max).replace(/\s+\S*$/, '')}…` : words;
};

const webPage = (value: unknown): string => {
  try {
    const url = new URL(text(value));
    return /^https?:$/.test(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};

const ask = async (path: string, params: Record<string, string>, key: string): Promise<{ total: number; data: Json[] }> => {
  const response = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, {
    headers: { 'x-api-key': key, 'user-agent': 'GoodDeedsTracker/1.0 (+https://gooddeedstracker.com)' },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`National Park Service answered ${response.status}`);
  const { total, data } = (await response.json()) as { total: unknown; data: unknown };
  return { total: Number(total) || 0, data: Array.isArray(data) ? data : [] };
};

/** An event without its own position gets its park's. Null when there is no position or upcoming day at all. */
export const toOpportunity = (event: Json, parks: Map<string, Json>, today: string): Opportunity | null => {
  const site = text(event.sitecode).toLowerCase();
  const spot = Number(event.latitude) ? event : parks.get(site);
  const latitude = Number(spot?.latitude);
  const longitude = Number(spot?.longitude);
  const dates = (Array.isArray(event.dates) ? event.dates.map(text) : [])
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= today)
    .sort()
    .slice(0, 30);
  const title = plain(event.title, 150);
  if (!latitude || !longitude || !dates.length || !title) return null;
  const times = (Array.isArray(event.times) ? event.times[0] : null) as Json | null;
  const signUpPage = webPage(event.regresurl);
  const park = plain(event.parkfullname, 100);
  return {
    id: `nps-${text(event.eventid) || text(event.id)}`,
    title,
    organization: park || 'National Park Service',
    description: plain(event.description, 400),
    dates,
    time: event.isallday === 'true' ? '' : [times?.timestart, times?.timeend].map((t) => text(t).replace(/^0/, '')).filter(Boolean).join(' to '),
    place: [...new Set([plain(event.location, 150), park].filter(Boolean))].join(', '),
    latitude,
    longitude,
    url: signUpPage || webPage(event.infourl) || `https://www.nps.gov/${/^[a-z]{4}$/.test(site) ? `${site}/` : ''}planyourvisit/calendar.htm`,
    signUp: !!signUpPage,
  };
};

export const loadOpportunities = async (key: string, now = new Date()): Promise<Opportunity[]> => {
  const day = (offset: number) => new Date(now.getTime() + offset * 86_400_000).toISOString().slice(0, 10);
  const start = day(-1); // it can still be yesterday in the US when it is today in UTC
  const params = { eventType: 'Volunteer Event', dateStart: start, dateEnd: day(DAYS_AHEAD), pageSize: String(PAGE_SIZE) };
  const events: Json[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { total, data } = await ask('events', { ...params, pageNumber: String(page) }, key);
    events.push(...data);
    if (data.length < PAGE_SIZE || events.length >= total) break;
  }
  const volunteer = events.filter((e) => Array.isArray(e.types) && e.types.includes('Volunteer Event') && isHelping(plain(e.title, 150)));
  const noPosition = [...new Set(volunteer.filter((e) => !Number(e.latitude)).map((e) => text(e.sitecode).toLowerCase()))].filter(Boolean);
  const parks = noPosition.length ? (await ask('parks', { parkCode: noPosition.join(','), limit: '100' }, key)).data : [];
  const byCode = new Map(parks.map((p) => [text(p.parkCode).toLowerCase(), p]));
  return volunteer.flatMap((e) => toOpportunity(e, byCode, start) ?? []);
};

export async function GET(): Promise<Response> {
  const key = process.env.NPS_API_KEY;
  if (!key) return Response.json({ error: 'Not set up yet' }, { status: 503 });
  try {
    // One answer serves everyone for six hours, which keeps this free and well under the key's limit.
    return Response.json(await loadOpportunities(key), {
      headers: { 'cache-control': 'public, s-maxage=21600, stale-while-revalidate=86400' },
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'The list can’t be loaded' }, { status: 502 });
  }
}
