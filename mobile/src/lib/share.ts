import { Platform, Share } from 'react-native';
import { cityLabel } from './places';
import type { DeedInput } from './deeds';

export const canShare = Platform.OS !== 'web' || (typeof navigator !== 'undefined' && 'share' in navigator);

/** Opens the phone's share menu. Leaves out who the deed is for and the notes. */
export const shareDeed = async ({ title, city, completed }: DeedInput) => {
  const place = city ? ` in ${cityLabel(city)}` : '';
  const message = completed ? `A good deed${place}: ${title}` : `I'm planning a good deed${place}: ${title}. Want to help?`;
  try {
    await Share.share({ message });
  } catch (e) {
    // Browsers report closing the menu as an error.
    if ((e as Error).name !== 'AbortError') throw e;
  }
};
