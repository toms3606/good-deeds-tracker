const ZIP_KEY = 'zip';

/** Keeps the five-digit part of whatever was typed or pasted, such as 95073-1234. */
export const cleanZip = (value: string): string => value.replace(/\D/g, '').slice(0, 5);

export const isZip = (value: string): boolean => /^\d{5}$/.test(value);

/** The last zip code searched, kept only in this browser. */
export const getSavedZip = (): string => {
  const saved = localStorage.getItem(ZIP_KEY) ?? '';
  return isZip(saved) ? saved : '';
};

export const saveZip = (zip: string): void => localStorage.setItem(ZIP_KEY, zip);

export interface Town {
  name: string;
  state: string;
  latitude: number;
  longitude: number;
}

/** The town for a zip code, or null if it can't be found quickly. Some event sites only search by town. */
export const findTown = async (zip: string): Promise<Town | null> => {
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zip}`, { signal: AbortSignal.timeout(3000) });
    const place = response.ok && (await response.json()).places?.[0];
    return place
      ? { name: place['place name'], state: place['state abbreviation'], latitude: Number(place.latitude), longitude: Number(place.longitude) }
      : null;
  } catch {
    return null;
  }
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface EventLink {
  label: string;
  about: string;
  url: string;
}

/** Event sites that open with results for a zip code or its town. */
export const eventSites = (zip: string, town: Town | null): EventLink[] => {
  const sites = [
    { label: 'JustServe', about: 'Volunteer projects', url: `https://www.justserve.org/projects?location=${zip}` },
    {
      label: 'Red Cross',
      about: 'Volunteer shifts',
      url: `https://volunteerconnection.redcross.org/?nd=public_shift_listing&view_id=2&zip_code=${zip}`,
    },
    { label: 'Feeding America', about: 'Your nearest food bank', url: `https://www.feedingamerica.org/find-your-local-foodbank?zip=${zip}` },
  ];
  if (!town) return sites;
  const city = slug(town.name);
  const state = slug(town.state);
  // Idealist's page for New York City is the one without a state.
  const idealist = city === 'new-york-city' ? city : `${city}-${state}`;
  return [
    { label: 'Eventbrite', about: 'Volunteer events with dates', url: `https://www.eventbrite.com/d/${state}--${city}/volunteer-events/` },
    { label: 'Idealist', about: 'Volunteer opportunities', url: `https://www.idealist.org/en/volunteer-in-${idealist}` },
    ...sites,
  ];
};

/** Web searches for the kinds of events that those sites don't cover well. */
export const webSearches = (zip: string): { label: string; url: string }[] =>
  [
    { label: 'Park and neighborhood cleanups', words: 'community cleanup events' },
    { label: 'Animal shelter events', words: 'animal shelter volunteer events' },
    { label: 'Blood drives', words: 'blood drives' },
    { label: 'Charity walks and fundraisers', words: 'charity walk and fundraiser events' },
  ].map(({ label, words }) => ({ label, url: `https://www.google.com/search?q=${encodeURIComponent(`${words} near ${zip}`)}` }));
