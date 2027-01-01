import { addDays, type Day, type Deed } from './deeds.ts';

export type Month = { year: number; month: number }; // month: 1 to 12

export const monthOf = (day: Day): Month => {
  const [year, month] = day.split('-').map(Number);
  return { year, month };
};

export const shiftMonth = ({ year, month }: Month, by: number): Month => {
  const index = year * 12 + (month - 1) + by;
  return { year: Math.floor(index / 12), month: (((index % 12) + 12) % 12) + 1 };
};

export const monthTitle = ({ year, month }: Month) =>
  new Date(year, month - 1, 1, 12).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

/** Weeks of a month, Sunday first. Days outside the month are null. */
export const monthWeeks = ({ year, month }: Month): (Day | null)[][] => {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const blanks = new Date(year, month - 1, 1, 12).getDay();
  const count = new Date(year, month, 0, 12).getDate();
  const cells: (Day | null)[] = [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: count }, (_, i) => addDays(first, i)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
};

const compact = (day: Day) => day.replace(/-/g, '');

// The recipient is left out of exported events on purpose: calendars are often shared.
/** Opens Google Calendar with the event filled in. The person still has to press Save there. */
export const googleCalendarUrl = (deed: Pick<Deed, 'title' | 'day' | 'notes'>) =>
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  `&text=${encodeURIComponent(deed.title)}` +
  `&dates=${compact(deed.day)}/${compact(addDays(deed.day, 1))}` +
  (deed.notes ? `&details=${encodeURIComponent(deed.notes)}` : '');

const icsText = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Calendar files must fold lines at 75 bytes. 24 characters never exceed that, even for emoji. */
const fold = (line: string) => (Array.from(line).length <= 24 ? line : Array.from(line).reduce((out, ch, i) => out + (i && i % 24 === 0 ? '\r\n ' : '') + ch, ''));

/** One all-day event in the standard format that Apple, Outlook and other calendars open. */
export const icsFile = (deed: Pick<Deed, 'id' | 'title' | 'day' | 'notes' | 'updatedAt'>) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Good Deeds Tracker//EN',
    'BEGIN:VEVENT',
    `UID:${deed.id}@gooddeedstracker.com`,
    `DTSTAMP:${deed.updatedAt.replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;VALUE=DATE:${compact(deed.day)}`,
    `DTEND;VALUE=DATE:${compact(addDays(deed.day, 1))}`,
    `SUMMARY:${icsText(deed.title)}`,
    ...(deed.notes ? [`DESCRIPTION:${icsText(deed.notes)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
