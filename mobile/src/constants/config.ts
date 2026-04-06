import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

export const API_BASE_URL =
  extra.apiBaseUrl ?? process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export const SOCKET_URL =
  extra.socketUrl ?? process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:3000';

export const GOOGLE_CLIENT_ID_IOS = extra.googleClientIdIos ?? '';
export const GOOGLE_CLIENT_ID_ANDROID = extra.googleClientIdAndroid ?? '';
export const FACEBOOK_APP_ID = extra.facebookAppId ?? '';

export const APP_SCHEME = 'hikingbuddy';
