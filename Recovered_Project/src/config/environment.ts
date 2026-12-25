/**
 * Environment configuration loaded strictly from local `.env` (via Babel inline transform
 * for Metro/APK builds and `jest.setup.js` / `process.env` in Node/Jest).
 *
 * SECURITY:
 * - Zero hardcoded API keys, client IDs, private tokens, or credentials in tracked source code.
 * - Live API transport is enabled by default in APK/runtime builds.
 * - Mock adapter is ONLY enabled in Jest (JEST_WORKER_ID) or when USE_MOCK_API=true.
 */
declare const process:
  | {
      env?: Record<string, string | undefined>;
    }
  | undefined;

export interface EnvironmentConfig {
  API_ENDPOINT: string;
  API_KEY: string;
  CLIENT_ID: string;
  ATTENDANCE_API_ENDPOINT: string;
  EXTRA_API_ENDPOINT: string;
  COURSE_REGISTRATION_API_ENDPOINT: string;
  COURSE_REGISTRATION_API_KEY: string;
  COURSE_REGISTRATION_CLIENT_ID: string;
  ADMISSION_API_ENDPOINT: string;
  ADMISSION_BASE_URL: string;
  ADMISSION_PAGE_URL: string;
  EBILL_URL: string;
  EBILL_CUSTOMER_ID: string;
  USE_MOCK_API: boolean;
}

const envSource: Record<string, string | undefined> = {
  API_ENDPOINT: typeof process !== 'undefined' ? process.env?.API_ENDPOINT : undefined,
  API_KEY: typeof process !== 'undefined' ? process.env?.API_KEY : undefined,
  CLIENT_ID: typeof process !== 'undefined' ? process.env?.CLIENT_ID : undefined,
  ATTENDANCE_API_ENDPOINT:
    typeof process !== 'undefined' ? process.env?.ATTENDANCE_API_ENDPOINT : undefined,
  EXTRA_API_ENDPOINT: typeof process !== 'undefined' ? process.env?.EXTRA_API_ENDPOINT : undefined,
  COURSE_REGISTRATION_API_ENDPOINT:
    typeof process !== 'undefined' ? process.env?.COURSE_REGISTRATION_API_ENDPOINT : undefined,
  COURSE_REGISTRATION_API_KEY:
    typeof process !== 'undefined' ? process.env?.COURSE_REGISTRATION_API_KEY : undefined,
  COURSE_REGISTRATION_CLIENT_ID:
    typeof process !== 'undefined' ? process.env?.COURSE_REGISTRATION_CLIENT_ID : undefined,
  ADMISSION_API_ENDPOINT:
    typeof process !== 'undefined' ? process.env?.ADMISSION_API_ENDPOINT : undefined,
  ADMISSION_BASE_URL: typeof process !== 'undefined' ? process.env?.ADMISSION_BASE_URL : undefined,
  ADMISSION_PAGE_URL: typeof process !== 'undefined' ? process.env?.ADMISSION_PAGE_URL : undefined,
  EBILL_URL: typeof process !== 'undefined' ? process.env?.EBILL_URL : undefined,
  EBILL_CUSTOMER_ID: typeof process !== 'undefined' ? process.env?.EBILL_CUSTOMER_ID : undefined,
  USE_MOCK_API: typeof process !== 'undefined' ? process.env?.USE_MOCK_API : undefined,
  JEST_WORKER_ID: typeof process !== 'undefined' ? process.env?.JEST_WORKER_ID : undefined,
};

export const ENV: EnvironmentConfig = {
  API_ENDPOINT: envSource.API_ENDPOINT || '',
  API_KEY: envSource.API_KEY || '',
  CLIENT_ID: envSource.CLIENT_ID || '',
  ATTENDANCE_API_ENDPOINT: envSource.ATTENDANCE_API_ENDPOINT || '',
  EXTRA_API_ENDPOINT: envSource.EXTRA_API_ENDPOINT || envSource.API_ENDPOINT || '',
  COURSE_REGISTRATION_API_ENDPOINT: envSource.COURSE_REGISTRATION_API_ENDPOINT || '',
  COURSE_REGISTRATION_API_KEY: envSource.COURSE_REGISTRATION_API_KEY || '',
  COURSE_REGISTRATION_CLIENT_ID: envSource.COURSE_REGISTRATION_CLIENT_ID || '',
  ADMISSION_API_ENDPOINT: envSource.ADMISSION_API_ENDPOINT || envSource.API_ENDPOINT || '',
  ADMISSION_BASE_URL:
    envSource.ADMISSION_BASE_URL || envSource.ADMISSION_API_ENDPOINT || envSource.API_ENDPOINT || '',
  ADMISSION_PAGE_URL: envSource.ADMISSION_PAGE_URL || '',
  EBILL_URL: envSource.EBILL_URL || 'https://e-bills.vn/pay/',
  EBILL_CUSTOMER_ID: envSource.EBILL_CUSTOMER_ID || '',
  USE_MOCK_API: envSource.USE_MOCK_API === 'true' || Boolean(envSource.JEST_WORKER_ID),
};
