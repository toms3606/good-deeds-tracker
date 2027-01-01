import { Linking, Platform } from 'react-native';
import { googleCalendarUrl, icsFile } from './calendar';
import type { Deed } from './deeds';

export const addToGoogleCalendar = (deed: Deed) => Linking.openURL(googleCalendarUrl(deed));

// The installed app will use the phone's own "new event" screen instead. That needs a store or
// test build, so until then this works only in the browser version.
export const canDownloadEvent = Platform.OS === 'web';

export const downloadEvent = (deed: Deed) => {
  const url = URL.createObjectURL(new Blob([icsFile(deed)], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'good-deed.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};
