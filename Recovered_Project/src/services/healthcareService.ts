import { ENDPOINTS, commonGet } from '../api';

/**
 * Reconstructed from Metro Module 2044 (HealthCare endpoints)
 */
export const healthcareService = {
  fetchReception: () => commonGet(ENDPOINTS.HEALTHCARE.RECEPTION),
  fetchUnderlyingCondition: () => commonGet(ENDPOINTS.HEALTHCARE.UNDERLYING_CONDITION),
  fetchMedicalSupply: () => commonGet(ENDPOINTS.HEALTHCARE.MEDICAL_SUPPLY),
  fetchExamination: () => commonGet(ENDPOINTS.HEALTHCARE.EXAMINATION),
};

