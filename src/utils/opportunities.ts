import { Deed } from '@/types/deed';
import { fromDateInput, toDateInput } from '@/utils/deedUtils';
import type { Town } from '@/utils/localEvents';

/** Something a person can sign up to help with. Ones from home have no dates or position. */
export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  description: string;
  dates: string[];
  time: string;
  place: string;
  latitude?: number;
  longitude?: number;
  url: string;
  signUp: boolean;
  category?: string;
}

export interface NearbyOpportunity extends Opportunity {
  miles: number;
}

export const MAX_MILES = 75;

const anyDay = { dates: [], time: '', place: 'From home, on any day', signUp: false, category: 'Community' };

/** Ways to help online, which are open to people everywhere. */
export const FROM_HOME: Opportunity[] = [
  {
    ...anyDay,
    id: 'home-loc',
    title: 'Type up historic letters and diaries',
    organization: 'Library of Congress, By the People',
    description: 'Transcribe or review pages so that everyone can search and read them.',
    url: 'https://crowd.loc.gov/',
  },
  {
    ...anyDay,
    id: 'home-smithsonian',
    title: 'Transcribe museum records',
    organization: 'Smithsonian Transcription Center',
    description: 'Type up field notes, letters and labels from the Smithsonian collections.',
    url: 'https://transcription.si.edu/',
  },
  {
    ...anyDay,
    id: 'home-zooniverse',
    title: 'Help scientists sort their data',
    organization: 'Zooniverse',
    description: 'Look at photos and records for research projects. There is no minimum time.',
    url: 'https://www.zooniverse.org/get-involved',
  },
  {
    ...anyDay,
    id: 'home-missing-maps',
    title: 'Map places for disaster relief',
    organization: 'Missing Maps',
    description: 'Trace buildings and roads from satellite pictures, so aid workers can find people.',
    url: 'https://www.missingmaps.org/',
  },
];

/** Every opportunity the site knows about, or null if the list can't be loaded. */
export const fetchOpportunities = async (): Promise<Opportunity[] | null> => {
  try {
    const response = await fetch('/api/opportunities', { signal: AbortSignal.timeout(25000) });
    const list = response.ok ? await response.json() : null;
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
};

const milesBetween = (aLat: number, aLon: number, bLat: number, bLon: number): number => {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h = Math.sin(rad(bLat - aLat) / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLon - aLon) / 2) ** 2;
  return 3959 * 2 * Math.asin(Math.sqrt(h));
};

/** Those within driving distance of a town, soonest first, without days that have passed. */
export const nearby = (all: Opportunity[], town: Town, now = new Date()): NearbyOpportunity[] => {
  const today = toDateInput(now);
  return all
    .map((o) => ({
      ...o,
      dates: o.dates.filter((d) => d >= today),
      miles: Math.round(milesBetween(town.latitude, town.longitude, o.latitude ?? NaN, o.longitude ?? NaN)),
    }))
    .filter((o) => o.dates.length && o.miles <= MAX_MILES)
    .sort((a, b) => a.dates[0].localeCompare(b.dates[0]) || a.miles - b.miles);
};

/** A planned deed for an opportunity on its next day, or today when it can be done on any day. */
export const deedFromOpportunity = (o: Opportunity): Omit<Deed, 'id'> => ({
  title: o.title,
  description: o.description,
  notes: [o.time, o.place, o.url].filter(Boolean).join('\n'),
  date: o.dates.length ? fromDateInput(o.dates[0]) : new Date(),
  recipient: o.organization,
  category: o.category ?? 'Environment',
  impact: 'small',
  completed: false,
});

/** Whether a saved deed came from this opportunity. */
export const isAdded = (o: Opportunity, deeds: Deed[]): boolean =>
  deeds.some((d) => d.title === o.title && !d.completed && (d.notes ?? '').split('\n').includes(o.url) && (!o.dates.length || o.dates.includes(toDateInput(d.date))));
