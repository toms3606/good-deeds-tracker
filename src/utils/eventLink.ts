import { format } from 'date-fns';
import { Deed } from '@/types/deed';
import { fromDateInput, toDateInput } from '@/utils/deedUtils';

export interface EventDetails {
  title: string;
  description: string;
  start: string;
  end: string;
  place: string;
}

/** The first web address in some text, which may be a whole shared message. */
export const findLink = (text: string): string | null => {
  const found = /https?:\/\/[^\s<>"']+/i.exec(text)?.[0] ?? (/^(www\.)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(text.trim()) ? `https://${text.trim()}` : null);
  if (!found) return null;
  try {
    return new URL(found.replace(/[.,;!?)\]]+$/, '')).href;
  } catch {
    return null;
  }
};

/** Event times are shown as the page gives them, in the event's own time zone. Only UTC is changed to the reader's. */
const parse = (value: string): { date: Date; time: string } | null => {
  if (!value) return null;
  const hasTime = value.includes('T');
  const date = !hasTime ? fromDateInput(value) : new Date(value.endsWith('Z') ? value : value.replace(/[+-]\d{2}:?\d{2}$/, ''));
  if (Number.isNaN(date.getTime())) return null;
  return { date, time: hasTime && format(date, 'HH:mm') !== '00:00' ? format(date, 'h:mm a') : '' };
};

const guessCategory = (title: string): string => {
  if (/\b(animals?|dogs?|cats?|pets?|humane|wildlife)\b/i.test(title)) return 'Animals';
  if (/\b(clean-?\s?ups?|beach|trails?|trees?|gardens?|planting|litter|creek|river|recycling)\b/i.test(title)) return 'Environment';
  return 'Community';
};

/** Turns what an event page says into a planned deed, with a note about what still needs filling in. */
export const deedFromEvent = (link: string, event: EventDetails | null): { values: Partial<Omit<Deed, 'id'>>; note: string } => {
  if (!event) {
    return {
      values: { category: 'Community', notes: link },
      note: "We couldn't read that page, so please type the name and date. Its link is saved in the notes.",
    };
  }
  const start = parse(event.start);
  const end = parse(event.end);
  const isPast = start && toDateInput(start.date) < toDateInput(new Date());
  const sameDay = start && end && toDateInput(start.date) === toDateInput(end.date);
  const time = start?.time && (sameDay && end.time && end.time !== start.time ? `${start.time} to ${end.time}` : start.time);
  const values = {
    title: event.title,
    category: guessCategory(event.title),
    description: event.description,
    notes: [time, event.place, link].filter(Boolean).join('\n'),
    ...(start && !isPast && { date: start.date }),
  };
  if (!start) return { values, note: "That page didn't give a date we could read, so please pick one." };
  if (isPast) return { values, note: `That page says it started on ${format(start.date, 'MMMM d, yyyy')}. Please check the date.` };
  return { values, note: 'Filled in from the event page. Check it, then save.' };
};

export const fetchEvent = async (link: string): Promise<EventDetails | null> => {
  try {
    const response = await fetch(`/api/event?url=${encodeURIComponent(link)}`, { signal: AbortSignal.timeout(12000) });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
};
