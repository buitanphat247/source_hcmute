import type { ApiResponse } from '../types';

export function unwrapApiResponse<T>(payload: T | ApiResponse<T>): T {
  if (payload && typeof payload === 'object') {
    const record = payload as ApiResponse<T>;
    if (record.Result !== undefined) {
      return record.Result;
    }
    if (record.Data !== undefined) {
      return record.Data;
    }
    if (record.data !== undefined) {
      return record.data;
    }
    if (record.Items !== undefined) {
      return record.Items;
    }
  }
  return payload as T;
}

