import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseDeed, type Deed } from './deeds';

// Each deed has its own entry, so saving one never rewrites, or risks, the others.
const PREFIX = 'deed:';

export const loadDeeds = async (): Promise<Deed[]> => {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  const entries = await AsyncStorage.multiGet(keys);
  return entries.map(([, json]) => parseDeed(json)).filter((d): d is Deed => d !== null);
};

export const saveDeed = (deed: Deed) => AsyncStorage.setItem(PREFIX + deed.id, JSON.stringify(deed));

export const removeDeed = (id: string) => AsyncStorage.removeItem(PREFIX + id);
