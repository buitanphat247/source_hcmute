import axios, { AxiosRequestConfig } from 'axios';
import { API_CONFIG, ENV } from '../config';
import { attachInterceptors } from './interceptors';
import { localMockAdapter } from './mockAdapter';

/**
 * Reconstructed from Metro Modules 1119 & 2051:
 * - mainApiClient -> ENV.API_ENDPOINT
 * - courseRegistrationApiClient -> ENV.COURSE_REGISTRATION_API_ENDPOINT
 * - attendanceApiClient -> ENV.ATTENDANCE_API_ENDPOINT
 * - AxiosRefreshTokenInstance -> ENV.API_ENDPOINT (without auth retry loop)
 *
 * Mock adapter is strictly isolated behind ENV.USE_MOCK_API (false in live APK builds).
 */
export const mainApiClient = axios.create({
  baseURL: API_CONFIG.MAIN_BASE_URL,
  timeout: API_CONFIG.TIMEOUT_MS,
  headers: { ...API_CONFIG.DEFAULT_HEADERS },
  ...(ENV.USE_MOCK_API ? { adapter: localMockAdapter } : {}),
});

export const courseRegistrationApiClient = axios.create({
  baseURL: API_CONFIG.COURSE_REGISTRATION_BASE_URL,
  timeout: API_CONFIG.TIMEOUT_MS,
  headers: { ...API_CONFIG.DEFAULT_HEADERS },
  ...(ENV.USE_MOCK_API ? { adapter: localMockAdapter } : {}),
});

export const attendanceApiClient = axios.create({
  baseURL: API_CONFIG.ATTENDANCE_BASE_URL,
  timeout: API_CONFIG.TIMEOUT_MS,
  headers: { ...API_CONFIG.DEFAULT_HEADERS },
  ...(ENV.USE_MOCK_API ? { adapter: localMockAdapter } : {}),
});

export const AxiosRefreshTokenInstance = axios.create({
  baseURL: API_CONFIG.MAIN_BASE_URL,
  timeout: API_CONFIG.TIMEOUT_MS,
  headers: {
    ...API_CONFIG.DEFAULT_HEADERS,
    ...(ENV.API_KEY ? { apiKey: ENV.API_KEY } : {}),
    ...(ENV.CLIENT_ID ? { clientId: ENV.CLIENT_ID } : {}),
  },
  ...(ENV.USE_MOCK_API ? { adapter: localMockAdapter } : {}),
});

attachInterceptors(mainApiClient, 'default');
attachInterceptors(courseRegistrationApiClient, 'course_registration');
attachInterceptors(attendanceApiClient, 'default');

export async function commonAttendanceGet<T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await attendanceApiClient.get<T>(url, config);
  return response.data;
}

export async function commonAttendancePost<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await attendanceApiClient.post<T>(url, data, config);
  return response.data;
}

export async function commonGet<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await mainApiClient.get<T>(url, config);
  return response.data;
}

export async function commonPost<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await mainApiClient.post<T>(url, data, config);
  return response.data;
}

export async function commonPut<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await mainApiClient.put<T>(url, data, config);
  return response.data;
}

export async function commonDelete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await mainApiClient.delete<T>(url, config);
  return response.data;
}

export async function commonCourseRegistrationGet<T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await courseRegistrationApiClient.get<T>(url, config);
  return response.data;
}

export async function commonCourseRegistrationPost<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await courseRegistrationApiClient.post<T>(url, data, config);
  return response.data;
}

export async function commonCourseRegistrationPut<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await courseRegistrationApiClient.put<T>(url, data, config);
  return response.data;
}

export async function commonCourseRegistrationDelete<T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await courseRegistrationApiClient.delete<T>(url, config);
  return response.data;
}
