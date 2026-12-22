import Config from 'react-native-config';

/** Comes from .env (or .env.local with "npm run android:local"). */
export const API_URL = (Config.API_URL ?? '').replace(/\/+$/, '');

if (!API_URL) {
  throw new Error('API_URL is missing: check the .env file and rebuild the app');
}
