import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

/**
 * Reconstructed from Metro Module 1127 (Hermes_Source/output.js lines 435486-435651)
 * Supported languages from BuildConfig.LANGUAGES: "vi,en-US"
 */
export const localeResources = {
  vi: {
    common: {
      appName: 'MY HCMUTE',
      universityName: 'Trường Đại học Công nghệ Kỹ thuật TP.HCM',
      login: 'Đăng nhập',
      logout: 'Đăng xuất',
      home: 'Trang chủ',
      schedule: 'Thời khóa biểu',
      examSchedule: 'Lịch thi',
      transcript: 'Bảng điểm',
      registration: 'Đăng ký học phần',
      invoice: 'Học phí & Hóa đơn',
      notifications: 'Thông báo',
      profile: 'Hồ sơ cá nhân',
      idCard: 'Thẻ sinh viên',
      idCardShared: 'Thẻ sinh viên / Giảng viên',
      menu: 'Tiện ích',
      attendance: 'Điểm danh lớp học',
      account: 'Tài khoản',
      biometricLogin: 'Đăng nhập sinh trắc học',
      disableBiometryTitle: 'Tắt xác thực sinh trắc học',
      disableBiometryConfirm: 'Bạn có chắc muốn tắt đăng nhập sinh trắc học?',
      cancel: 'Hủy',
      confirm: 'Xác nhận',
      language: 'Ngôn ngữ',
      vietnamese: 'Tiếng Việt',
      english: 'English',
      serverLabel: 'Máy chủ',
      usernamePlaceholder: 'Mã sinh viên / Giảng viên',
      passwordPlaceholder: 'Mật khẩu',
      ssoLogin: 'Đăng nhập qua Office 365 / SSO',
      forgotPassword: 'Quên mật khẩu?',
      admissionPortal: 'Cổng tuyển sinh',
      mockNotice: 'Chế độ mô phỏng (không kết nối máy chủ xác thực)',
    },
  },
  'en-US': {
    common: {
      appName: 'MY HCMUTE',
      universityName: 'HCMC University of Technology and Engineering',
      login: 'Sign In',
      logout: 'Sign Out',
      home: 'Home',
      schedule: 'Class Schedule',
      examSchedule: 'Exam Schedule',
      transcript: 'Academic Transcript',
      registration: 'Course Registration',
      invoice: 'Tuition & Invoices',
      notifications: 'Notifications',
      profile: 'Profile',
      idCard: 'Student ID Card',
      idCardShared: 'Student / Lecturer Card',
      menu: 'Menu',
      attendance: 'Class Attendance',
      account: 'Account',
      biometricLogin: 'Biometric Sign-In',
      disableBiometryTitle: 'Disable Biometric Authentication',
      disableBiometryConfirm: 'Are you sure you want to disable biometric sign-in?',
      cancel: 'Cancel',
      confirm: 'Confirm',
      language: 'Language',
      vietnamese: 'Tiếng Việt',
      english: 'English',
      serverLabel: 'Server',
      usernamePlaceholder: 'Student / Lecturer ID',
      passwordPlaceholder: 'Password',
      ssoLogin: 'Sign in with Office 365 / SSO',
      forgotPassword: 'Forgot password?',
      admissionPortal: 'Admission Portal',
      mockNotice: 'Mock mode (no live authentication server connected)',
    },
  },
} as const;

i18n.use(initReactI18next).init({
  resources: localeResources,
  lng: 'vi',
  fallbackLng: 'vi',
  supportedLngs: ['vi', 'en-US'],
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;

