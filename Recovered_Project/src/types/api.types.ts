import type { AxiosRequestConfig } from 'axios';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiResponse<T = unknown> {
  Result?: T;
  Data?: T;
  data?: T;
  Items?: T;
  Status?: number;
  Message?: string;
  IsSuccess?: boolean;
}

export interface ApiErrorPayload {
  status?: number;
  code?: string;
  message: string;
  type: 'networkError' | 'sessionExpired' | 'courseRegistrationSessionExpired' | 'serviceUnavailable' | 'systemError' | 'unknown';
  endpoint?: string;
  raw?: unknown;
}

export interface RetryableAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
  _retryForToken?: boolean;
  _retryCount503?: number;
}

