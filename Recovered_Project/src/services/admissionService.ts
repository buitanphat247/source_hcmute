import { ENDPOINTS, commonGet, commonPost } from '../api';
import type { AuthTokenResponse, NotificationItem, QRCodeItem } from '../types';
import { loginWithCredentials } from './authService';

/**
 * Reconstructed from Metro Module 2050 (Admission endpoints)
 */
export const admissionService = {
  loginWithCredentialsForAdmission: (username: string, password: string): Promise<AuthTokenResponse> =>
    loginWithCredentials(username, password),
  getAdmissionPaymentQRs: () => commonGet<QRCodeItem[]>(ENDPOINTS.ADMISSION.GET_ALL_QR),
  getAdmissionRefreshToken: () =>
    commonGet<AuthTokenResponse>(ENDPOINTS.AUTH.GET_REFRESH_TOKEN_LEADING_SLASH),
  fetchAdmissionNotification: () => commonGet<NotificationItem[]>(ENDPOINTS.ADMISSION.NOTIFICATIONS),
  fetchAdmissionNotificationDetail: (messageId: string) =>
    commonGet<NotificationItem>(ENDPOINTS.ADMISSION.NOTIFICATION_DETAIL(messageId)),
  fetchPhieuThongTinSinhVien: () => commonPost(ENDPOINTS.ADMISSION.DOWNLOAD_STUDENT_INFO),
  fetchPhieuLyLichSinhVien: () => commonPost(ENDPOINTS.ADMISSION.DOWNLOAD_STUDENT_PROFILE),
};

