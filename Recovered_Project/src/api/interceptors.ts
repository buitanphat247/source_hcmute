import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG, ENV } from '../config';
import type { RetryableAxiosRequestConfig } from '../types';
import { normalizeHttpError } from './errors';

export interface TokenProvider {
  getAccessToken: () => string | null;
  getCourseRegistrationToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  onSessionExpired: (context: 'default' | 'course_registration') => void;
}

let activeTokenProvider: TokenProvider = {
  getAccessToken: () => null,
  getCourseRegistrationToken: () => null,
  refreshAccessToken: async () => null,
  onSessionExpired: () => undefined,
};

export function setAuthTokenProvider(provider: TokenProvider): void {
  activeTokenProvider = provider;
}

let refreshPromise: Promise<string | null> | null = null;

/**
 * Single-flight token refresh queue matching Module 1119 (ensureTokenValid).
 */
export async function ensureTokenValid(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = activeTokenProvider
      .refreshAccessToken()
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function attachInterceptors(
  instance: AxiosInstance,
  context: 'default' | 'course_registration' = 'default'
): void {
  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token =
      context === 'course_registration'
        ? activeTokenProvider.getCourseRegistrationToken()
        : activeTokenProvider.getAccessToken();

    if (token && !config.headers.Authorization) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }

    if (context === 'course_registration') {
      config.headers.set('Accept', 'application/json');
      if (ENV.COURSE_REGISTRATION_API_ENDPOINT) {
        config.headers.set('Origin', ENV.COURSE_REGISTRATION_API_ENDPOINT);
      }
      config.headers.set('User-Agent', API_CONFIG.COURSE_REGISTRATION_USER_AGENT);
      if (ENV.COURSE_REGISTRATION_API_KEY) {
        config.headers.set('apiKey', ENV.COURSE_REGISTRATION_API_KEY);
      }
      if (ENV.COURSE_REGISTRATION_CLIENT_ID) {
        config.headers.set('clientId', ENV.COURSE_REGISTRATION_CLIENT_ID);
      }
    } else {
      if (ENV.API_KEY) {
        config.headers.set('apiKey', ENV.API_KEY);
      }
      if (ENV.CLIENT_ID) {
        config.headers.set('clientId', ENV.CLIENT_ID);
      }
    }

    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalConfig = error?.config as RetryableAxiosRequestConfig | undefined;
      const status = error?.response?.status as number | undefined;

      if (status === 401 && originalConfig && !originalConfig._retryForToken) {
        originalConfig._retryForToken = true;
        if (context === 'default') {
          const nextToken = await ensureTokenValid();
          if (nextToken) {
            if (
              originalConfig.headers &&
              typeof (originalConfig.headers as { set?: unknown }).set === 'function'
            ) {
              (originalConfig.headers as { set: (k: string, v: string) => void }).set(
                'Authorization',
                `Bearer ${nextToken}`
              );
            } else {
              originalConfig.headers = {
                ...originalConfig.headers,
                Authorization: `Bearer ${nextToken}`,
              };
            }
            return instance.request(originalConfig);
          }
        }
        activeTokenProvider.onSessionExpired(context);
      }

      if (status === 503 && originalConfig) {
        const currentRetries = originalConfig._retryCount503 ?? 0;
        if (currentRetries < API_CONFIG.MAX_503_RETRIES) {
          originalConfig._retryCount503 = currentRetries + 1;
          return instance.request(originalConfig);
        }
      }

      return Promise.reject(normalizeHttpError(error, originalConfig?.url, context));
    }
  );
}

