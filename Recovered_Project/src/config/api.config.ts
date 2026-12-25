import { ENV } from './environment';

export const API_CONFIG = {
  TIMEOUT_MS: 30000,
  MAX_503_RETRIES: 2,
  MAIN_BASE_URL: ENV.API_ENDPOINT,
  COURSE_REGISTRATION_BASE_URL: ENV.COURSE_REGISTRATION_API_ENDPOINT,
  ATTENDANCE_BASE_URL: ENV.ATTENDANCE_API_ENDPOINT,
  ADMISSION_BASE_URL: ENV.ADMISSION_API_ENDPOINT,
  COURSE_REGISTRATION_USER_AGENT:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0',
  DEFAULT_HEADERS: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
} as const;

