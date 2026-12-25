import { CACHE_KEYS } from '../config';
import { studentService } from '../services';
import type { YearTermResponse } from '../types';

const memoryCache = new Map<string, unknown>();

/**
 * Reconstructed from Metro Module 1118 (ServiceUtils) & Module 1117 (getCachedYearStudyAndTerm)
 */
export const academicRepository = {
  async getStudentYearTerm(): Promise<YearTermResponse[]> {
    const cached = memoryCache.get(CACHE_KEYS.STUDENT_YEARTERM) as YearTermResponse[] | undefined;
    if (cached && cached.length > 0) {
      return cached;
    }
    const result = await studentService.getYearStudyAndTerm();
    memoryCache.set(CACHE_KEYS.STUDENT_YEARTERM, result);
    return result;
  },

  clearYearTermCache(): void {
    memoryCache.delete(CACHE_KEYS.STUDENT_YEARTERM);
    memoryCache.delete(CACHE_KEYS.LECTURER_YEARTERM);
    memoryCache.delete(CACHE_KEYS.STUDENT_WEEKS);
    memoryCache.delete(CACHE_KEYS.LECTURER_WEEKS);
  },

  removeAllCachedData(): void {
    memoryCache.clear();
  },
};

