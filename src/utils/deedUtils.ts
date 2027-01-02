
import { format } from 'date-fns';
import { Deed } from '@/types/deed';

/** Fired on window whenever the saved deeds change in this tab. */
export const DEEDS_CHANGED = 'deeds-changed';

// Sample deed categories
export const DEED_CATEGORIES = [
  'Family',
  'Friends',
  'Strangers',
  'Community',
  'Environment',
  'Animals',
  'Other'
];

// Generate a unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
};

// A deed happens on a calendar day, so dates are kept as yyyy-MM-dd with no time or time zone.
export const toDateInput = (date: Date): string => format(date, 'yyyy-MM-dd');

export const fromDateInput = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// Older deeds were saved as midnight UTC, which showed as the day before in the Americas.
// Read the day that was picked, whichever way it was saved.
const parseSavedDate = (value: string): Date =>
  /^\d{4}-\d{2}-\d{2}(T00:00:00\.000Z)?$/.test(value) ? fromDateInput(value.slice(0, 10)) : new Date(value);

// Get deeds from local storage
export const getDeeds = (): Deed[] => {
  const storedDeeds = localStorage.getItem('deeds');
  if (!storedDeeds) return [];
  return JSON.parse(storedDeeds).map((deed: Omit<Deed, 'date'> & { date: string }) => ({
    ...deed,
    date: parseSavedDate(deed.date)
  }));
};

// Save deeds to local storage
export const saveDeeds = (deeds: Deed[]): void => {
  localStorage.setItem('deeds', JSON.stringify(deeds.map(deed => ({ ...deed, date: toDateInput(deed.date) }))));
  window.dispatchEvent(new Event(DEEDS_CHANGED));
};

// Add a new deed
export const addDeed = (deed: Omit<Deed, 'id'>): Deed => {
  const newDeed = {
    ...deed,
    id: generateId()
  };
  
  const deeds = getDeeds();
  saveDeeds([...deeds, newDeed]);
  
  return newDeed;
};

// Update several deeds at once
export const updateDeeds = (updated: Deed[]): void => {
  const byId = new Map(updated.map(deed => [deed.id, deed]));
  saveDeeds(getDeeds().map(deed => byId.get(deed.id) ?? deed));
};

// Update a deed
export const updateDeed = (updatedDeed: Deed): Deed => {
  updateDeeds([updatedDeed]);
  return updatedDeed;
};

// Delete a deed
export const deleteDeed = (id: string): void => {
  const deeds = getDeeds();
  saveDeeds(deeds.filter(deed => deed.id !== id));
};

// Delete several deeds at once
export const deleteDeeds = (deleted: Deed[]): void => {
  const ids = new Set(deleted.map(deed => deed.id));
  saveDeeds(getDeeds().filter(deed => !ids.has(deed.id)));
};

// Put back deeds that were just deleted
export const restoreDeeds = (deeds: Deed[]): void => {
  saveDeeds([...getDeeds(), ...deeds]);
};

export const restoreDeed = (deed: Deed): void => restoreDeeds([deed]);

// Format date to display 
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  }).format(date);
};
