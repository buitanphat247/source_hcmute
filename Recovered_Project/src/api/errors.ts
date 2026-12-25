import type { AxiosError } from 'axios';
import type { ApiErrorPayload } from '../types';

/**
 * Reconstructed from Metro Module 2041 (handleNetworkHttpError, handleServerHttpError, isServerErrorStatus)
 */
export class ApiClientError extends Error {
  readonly payload: ApiErrorPayload;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.payload = payload;
  }
}

export function isServerErrorStatus(status?: number): boolean {
  return typeof status === 'number' && status >= 500 && status <= 599;
}

export function normalizeHttpError(
  error: unknown,
  endpoint?: string,
  context?: 'course_registration' | 'default'
): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  const axiosErr = error as AxiosError<{ Message?: string; message?: string }>;
  const status = axiosErr?.response?.status;

  if (!axiosErr?.response) {
    return new ApiClientError({
      type: 'networkError',
      message: 'Lỗi kết nối mạng. Vui lòng kiểm tra đường truyền.',
      endpoint,
      raw: error,
    });
  }

  if (status === 401) {
    return new ApiClientError({
      status,
      type: context === 'course_registration' ? 'courseRegistrationSessionExpired' : 'sessionExpired',
      message:
        context === 'course_registration'
          ? 'Phiên đăng ký học phần đã hết hạn.'
          : 'Phiên đăng nhập đã hết hạn.',
      endpoint,
      raw: error,
    });
  }

  if (status === 503) {
    return new ApiClientError({
      status,
      type: 'serviceUnavailable',
      message: 'Dịch vụ tạm thời gián đoạn (503).',
      endpoint,
      raw: error,
    });
  }

  if (isServerErrorStatus(status)) {
    return new ApiClientError({
      status,
      type: 'systemError',
      message: axiosErr.response.data?.Message || axiosErr.response.data?.message || 'Lỗi hệ thống máy chủ.',
      endpoint,
      raw: error,
    });
  }

  return new ApiClientError({
    status,
    type: 'unknown',
    message: axiosErr.response.data?.Message || axiosErr.response.data?.message || axiosErr.message || 'Lỗi không xác định.',
    endpoint,
    raw: error,
  });
}

