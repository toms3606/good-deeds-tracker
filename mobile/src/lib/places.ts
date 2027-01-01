// City lookup that runs entirely on the phone. An exact position is only ever used to find the
// nearest city. It is never stored or sent anywhere.
import { CITY_LINES, COUNTRIES } from '../data/cities.ts';

/** A city, with the coordinates of its center rather than of any person. */
export type City = { name: string; region: string; country: string; lat: number; lng: number };

let cache: City[] | null = null;
const allCities = (): City[] =>
  (cache ??= CITY_LINES.split('\n').map((line) => {
    const [name, region, country, lat, lng] = line.split('|');
    return { name, region, country, lat: Number(lat), lng: Number(lng) };
  }));

export const cityLabel = (c: City) => `${c.name}, ${c.region || COUNTRIES[c.country] || c.country}`;
export const cityKey = (c: City) => [c.name, c.region, c.country, c.lat, c.lng].join('|');

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Cities whose label starts with the typed text, largest first. "Portland ME" and "portland, me" both work. */
export const searchCities = (query: string, limit = 6): City[] => {
  const q = plain(query);
  if (q.length < 2) return [];
  const found: City[] = [];
  for (const city of allCities()) {
    if (plain(cityLabel(city)).startsWith(q)) {
      found.push(city);
      if (found.length === limit) break;
    }
  }
  return found;
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const distanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
};

/** The nearest listed city, or null when none is within 100 km, such as at sea. */
export const nearestCity = (lat: number, lng: number): City | null => {
  let best: City | null = null;
  let bestKm = 100;
  for (const city of allCities()) {
    if (Math.abs(city.lat - lat) > 1) continue;
    const km = distanceKm(lat, lng, city.lat, city.lng);
    if (km < bestKm) {
      best = city;
      bestKm = km;
    }
  }
  return best;
};
