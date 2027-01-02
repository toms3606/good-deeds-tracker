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

const webSearch = (words: string) => `https://www.google.com/search?q=${encodeURIComponent(words)}`;

/** JustServe lists volunteer projects and takes a zip code in its address. */
export const justServeUrl = (zip: string): string => `https://www.justserve.org/projects?location=${zip}`;

/** Web searches for local events. The site has no listings of its own, so each opens in a new tab. */
export const localEventSearches = (zip: string): { label: string; url: string }[] =>
  [
    { label: 'Volunteer events', words: 'volunteer events' },
    { label: 'Food banks and community meals', words: 'food bank volunteer events' },
    { label: 'Park and neighborhood cleanups', words: 'community cleanup events' },
    { label: 'Animal shelter events', words: 'animal shelter volunteer events' },
    { label: 'Blood drives', words: 'blood drives' },
    { label: 'Charity walks and fundraisers', words: 'charity walk and fundraiser events' },
  ].map(({ label, words }) => ({ label, url: webSearch(`${words} near ${zip}`) }));
