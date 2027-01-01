import { cityLabel, type City } from './places.ts';

const webSearch = (words: string) => `https://www.google.com/search?q=${encodeURIComponent(words)}`;

/** Places to look for good deeds near a city. Each opens in the browser; nothing is collected by this app. */
export const nearbySearches = (city: City) => {
  const place = cityLabel(city);
  return [
    { label: 'Volunteer opportunities', url: webSearch(`volunteer opportunities near ${place}`) },
    { label: 'Food banks and community meals', url: webSearch(`food bank volunteer near ${place}`) },
    { label: 'Park, beach and trail cleanups', url: webSearch(`cleanup volunteer event near ${place}`) },
    { label: 'Animal shelters', url: webSearch(`animal shelter volunteer near ${place}`) },
    { label: 'Visiting or helping older people', url: webSearch(`volunteer with seniors near ${place}`) },
    { label: 'Blood drives', url: webSearch(`blood drive near ${place}`) },
  ];
};

/** Services that use the person's own account or location settings. */
export const COMMUNITY_SITES = [
  { label: 'Nextdoor', url: 'https://nextdoor.com/' },
  { label: 'Facebook Events', url: 'https://www.facebook.com/events/' },
  { label: 'Idealist', url: 'https://www.idealist.org/en/volunteer-opportunities' },
];
