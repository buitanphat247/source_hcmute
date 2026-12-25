import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserRole } from '../types';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@uis_access_token',
  REFRESH_TOKEN: '@uis_refresh_token',
  USER_CREDENTIALS: '@uis_user_credentials',
  USER_SESSION: '@uis_user_session',
  HOME_CUSTOM_FEATURES: '@uis_home_custom_features',
  BIOMETRY_ENABLED: '@uis_biometry_enabled',
  LANGUAGE: '@uis_language',
  COURSE_REG_TOKEN: '@uis_course_reg_token',
} as const;

export interface PersistedCredentials {
  username: string;
  password: string;
}

export interface PersistedUserSession {
  id: string;
  fullName: string;
  role: UserRole;
  token: string;
  refreshToken: string;
  courseRegistrationToken?: string;
  isSso?: boolean;
  idToken?: string;
}

/**
 * Persistent session & settings storage service (backed by @react-native-async-storage/async-storage).
 */
export const sessionStorageService = {
  async saveSession(session: PersistedUserSession): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(session));
    await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.token);
    await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
    if (session.courseRegistrationToken) {
      await AsyncStorage.setItem(STORAGE_KEYS.COURSE_REG_TOKEN, session.courseRegistrationToken);
    }
  },

  async saveCourseRegistrationToken(token: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.COURSE_REG_TOKEN, token);
  },

  async loadCourseRegistrationToken(): Promise<string | null> {
    return AsyncStorage.getItem(STORAGE_KEYS.COURSE_REG_TOKEN);
  },

  async loadSession(): Promise<PersistedUserSession | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER_SESSION);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as PersistedUserSession;
      if (!parsed.courseRegistrationToken) {
        const regTok = await AsyncStorage.getItem(STORAGE_KEYS.COURSE_REG_TOKEN);
        if (regTok) {
          parsed.courseRegistrationToken = regTok;
        }
      }
      return parsed;
    } catch {
      return null;
    }
  },

  async clearSession(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER_SESSION,
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.USER_CREDENTIALS,
      STORAGE_KEYS.COURSE_REG_TOKEN,
    ]);
  },

  async saveCredentials(credentials: PersistedCredentials): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, JSON.stringify(credentials));
  },

  async loadCredentials(): Promise<PersistedCredentials | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER_CREDENTIALS);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as PersistedCredentials;
    } catch {
      return null;
    }
  },

  async setBiometryEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.BIOMETRY_ENABLED, enabled ? 'true' : 'false');
  },

  async isBiometryEnabled(): Promise<boolean> {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.BIOMETRY_ENABLED);
    return val === 'true';
  },

  async saveLanguage(lang: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  },

  async loadLanguage(): Promise<string | null> {
    return AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
  },

  async saveHomeCustomFeatures(featureKeys: string[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.HOME_CUSTOM_FEATURES, JSON.stringify(featureKeys));
  },

  async loadHomeCustomFeatures(): Promise<string[] | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.HOME_CUSTOM_FEATURES);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return null;
    }
  },
};

