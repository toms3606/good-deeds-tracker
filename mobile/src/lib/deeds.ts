// Plain deed logic with no phone or storage code, so it can be tested on its own.

import type { City } from './places.ts';

export const CATEGORIES = [
  'Family',
  'Friends',
  'Strangers',
  'Community',
  'Environment',
  'Animals',
  'Other',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const IMPACTS = ['small', 'medium', 'large'] as const;
export type Impact = (typeof IMPACTS)[number];

/** A calendar day as YYYY-MM-DD. Never a timestamp, so it cannot shift with time zones. */
export type Day = string;

export type DeedInput = {
  title: string;
  notes: string;
  recipient: string;
  day: Day;
  category: Category | null;
  impact: Impact;
  completed: boolean;
  /** Where it happened, to the city and no closer. */
  city: City | null;
};

export type Deed = DeedInput & {
  id: string;
  /** Timestamps, kept so a later sync can tell which copy is newer. */
  createdAt: string;
  updatedAt: string;
};

const pad = (n: number) => String(n).padStart(2, '0');

export const toDay = (date: Date): Day =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Noon avoids daylight-saving changes moving the result to another day.
const toDate = (day: Day): Date => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (day: Day, count: number): Day => {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
};

export const formatDay = (day: Day, today: Day): string => {
  if (day === today) return 'Today';
  if (day === addDays(today, -1)) return 'Yesterday';
  if (day === addDays(today, 1)) return 'Tomorrow';
  return toDate(day).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const newDeedInput = (today: Day, title = ''): DeedInput => ({
  title,
  notes: '',
  recipient: '',
  day: today,
  category: null,
  impact: 'small',
  completed: false,
  city: null,
});

const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const createDeed = (input: DeedInput, now = new Date()): Deed => ({
  ...clean(input),
  id: makeId(),
  createdAt: now.toISOString(),
  updatedAt: now.toISOString(),
});

export const editDeed = (deed: Deed, changes: Partial<DeedInput>, now = new Date()): Deed => ({
  ...deed,
  ...clean({ ...deed, ...changes }),
  updatedAt: now.toISOString(),
});

const clean = (input: DeedInput): DeedInput => ({
  title: input.title.trim(),
  notes: input.notes.trim(),
  recipient: input.recipient.trim(),
  day: input.day,
  category: input.category,
  impact: input.impact,
  completed: input.completed,
  city: input.city,
});

/** Planned deeds soonest first, completed deeds newest first. */
export const splitDeeds = (deeds: Deed[]) => ({
  planned: deeds
    .filter((d) => !d.completed)
    .sort((a, b) => a.day.localeCompare(b.day) || a.createdAt.localeCompare(b.createdAt)),
  done: deeds
    .filter((d) => d.completed)
    .sort((a, b) => b.day.localeCompare(a.day) || b.createdAt.localeCompare(a.createdAt)),
});

/** Cities with the number of deeds done in each, busiest first. */
export const deedsByCity = (deeds: Deed[]) => {
  const totals = new Map<string, { city: City; count: number }>();
  for (const { city, completed } of deeds) {
    if (!city || !completed) continue;
    const key = [city.name, city.region, city.country, city.lat, city.lng].join('|');
    const entry = totals.get(key) ?? { city, count: 0 };
    entry.count += 1;
    totals.set(key, entry);
  }
  return [...totals.values()].sort((a, b) => b.count - a.count || a.city.name.localeCompare(b.city.name));
};

/** Reads one stored deed. Returns null for anything damaged instead of crashing the app. */
export const parseDeed = (json: string | null): Deed | null => {
  if (!json) return null;
  try {
    const d = JSON.parse(json);
    const valid =
      typeof d?.id === 'string' &&
      typeof d.title === 'string' &&
      typeof d.createdAt === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(d.day);
    // Deeds saved before cities were added have none.
    return valid ? { ...d, city: d.city ?? null } : null;
  } catch {
    return null;
  }
};
