import * as Location from 'expo-location';
import { nearestCity, type City } from './places';

/** Finds the nearest city. The exact position stays inside this function. Errors are safe to show. */
export const findMyCity = async (): Promise<City> => {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) throw new Error('Location is turned off for this app. You can type a city instead.');
  let position: Location.LocationObject;
  try {
    position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Lowest });
  } catch {
    throw new Error('Your location could not be found. You can type a city instead.');
  }
  const city = nearestCity(position.coords.latitude, position.coords.longitude);
  if (!city) throw new Error('No city was found near you. You can type one instead.');
  return city;
};
