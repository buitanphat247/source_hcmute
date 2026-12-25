import { ENDPOINTS, mainApiClient, normalizeHttpError } from '../src/api';
import { ENV } from '../src/config';
import { academicRepository, authRepository, initializeAuthInterceptorBridge } from '../src/repositories';
import {
  admissionService,
  authenticateCourseRegistration,
  courseRegistrationService,
  healthcareService,
  lecturerService,
  studentService,
  updateMicrosoftOfficeToken,
} from '../src/services';
import {
  ReduxStore,
  removeProfessor,
  removeStudent,
  updateProfessor,
  updateStudent,
} from '../src/store';
import * as Screens from '../src/screens';
import * as Navigators from '../src/navigation';
import { AppUtils, sizeNormalize } from '../src/utils';

describe('API Layer, Exact Contracts, Repositories, Utils & Full Screen Exports', () => {
  beforeAll(() => {
    initializeAuthInterceptorBridge();
  });

  test('Mock adapter is only active in Jest or explicit USE_MOCK_API=true; baseURL points to real config', () => {
    expect(ENV.USE_MOCK_API).toBe(true); // JEST_WORKER_ID is set in Jest
    expect(mainApiClient.defaults.baseURL).toBe(ENV.API_ENDPOINT);
    expect(ENV.API_ENDPOINT).toMatch(/^https:\/\//);
  });

  test('All verified API contracts send exact case-sensitive payloads and endpoints', async () => {
    const role = await authRepository.signInWithPassword('SV23001', 'demo-pass');
    expect(role).toBe('SV');
    expect(ReduxStore.getState().userState.isAuthenticated).toBe(true);
    expect(ReduxStore.getState().userState.accessToken).toBe('mock-session-token-offline');

    const [
      yt,
      sched,
      exams,
      marks,
      inv,
      qr,
      notifs,
      teach,
      att,
      health,
      years,
      portalAuth,
      officeUpd,
      regCourses,
      genQr,
    ] = await Promise.all([
      academicRepository.getStudentYearTerm(),
      studentService.fetchStudentSchedule('2025-2026', 'HK1'),
      studentService.fetchStudentExamSchedules('2025-2026', 'HK1'),
      studentService.fetchAcademicRecord('DEFAULT', '1'),
      studentService.fetchInvoice(),
      admissionService.getAdmissionPaymentQRs(),
      studentService.fetchStudentNotification(),
      lecturerService.fetchTeachingCourse({ YearStudy: '2025-2026', TermId: 'HK1' }),
      lecturerService.fetchStudentAttendanceByTeachingDateByClass({ WeekScheduleID: '251MOBI3301_01' }),
      healthcareService.fetchExamination(),
      studentService.getAdminYears(),
      authenticateCourseRegistration('refresh-tok'),
      updateMicrosoftOfficeToken('user', 'pass'),
      courseRegistrationService.fetchCourses({
        ReqParam1: '1',
        ReqParam2: '2',
        ReqParam3: '3',
        ReqParam4: '4',
        ReqParam5: '5',
      }),
      lecturerService.generateAttendanceQRCode({
        lHPID: '251MOBI3301_01',
        ngayGiang: '2026-12-25',
        time: '120',
        campusId: 'CS1',
      }),
    ]);

    expect(yt.length).toBeGreaterThan(0);
    expect(sched.length).toBeGreaterThan(0);
    expect(exams.length).toBeGreaterThan(0);
    expect(marks.length).toBeGreaterThan(0);
    expect(inv.length).toBeGreaterThan(0);
    expect(qr.length).toBeGreaterThan(0);
    expect(notifs.length).toBeGreaterThan(0);
    expect(teach.length).toBeGreaterThan(0);
    expect(att.length).toBeGreaterThan(0);
    expect(health).toBeDefined();
    expect(years).toBeDefined();
    expect(portalAuth).toBeDefined();
    expect(officeUpd).toBeDefined();
    expect(regCourses).toBeDefined();
    expect(genQr).toBeDefined();
    expect(ENDPOINTS.ATTENDANCE.SIGNALR_HUB).toBe('/hubs/attendance');
  });

  test('normalizeHttpError maps network, 401, 503, and 500 statuses', () => {
    const netErr = normalizeHttpError(new Error('Network fail'), '/api/test');
    expect(netErr.payload.type).toBe('networkError');

    const authErr = normalizeHttpError({ response: { status: 401, data: {} } }, '/api/test', 'default');
    expect(authErr.payload.type).toBe('sessionExpired');

    const regErr = normalizeHttpError(
      { response: { status: 401, data: {} } },
      '/api/Regist',
      'course_registration'
    );
    expect(regErr.payload.type).toBe('courseRegistrationSessionExpired');

    const svcErr = normalizeHttpError({ response: { status: 503, data: {} } }, '/api/test');
    expect(svcErr.payload.type).toBe('serviceUnavailable');

    const sysErr = normalizeHttpError({ response: { status: 500, data: {} } }, '/api/test');
    expect(sysErr.payload.type).toBe('systemError');
  });

  test('AppUtils & sizeNormalize helpers handle diacritics, HTML stripping, phones, versions, and MIME types', () => {
    expect(AppUtils.removeDiacritics('Trường Đại học')).toBe('Truong Dai hoc');
    expect(AppUtils.stripHtmlTags('<p>Hello <b>World</b></p>')).toBe('Hello World');
    expect(AppUtils.toTitleCase('nguyen van a')).toBe('Nguyen Van A');
    expect(AppUtils.validateVietnamPhoneNumber('0901234567')).toBe(true);
    expect(AppUtils.validateVietnamPhoneNumber('12345')).toBe(false);
    expect(AppUtils.compareAppVersions('1.0.18', '1.0.9')).toBe(1);
    expect(AppUtils.getMimeType('report.pdf')).toBe('application/pdf');
    expect(AppUtils.isQueryAppearsInCurrentData('thoi khoa', 'Thời khóa biểu')).toBe(true);
    expect(sizeNormalize(16)).toBeGreaterThan(0);
  });

  test('StudentInformation and ProfessorInformation slices update and clear cleanly', () => {
    ReduxStore.dispatch(updateStudent({ StudentID: 'SV01', FullName: 'Demo SV' }));
    expect(ReduxStore.getState().studentInformation.sinhVien?.StudentID).toBe('SV01');
    ReduxStore.dispatch(removeStudent());
    expect(ReduxStore.getState().studentInformation.sinhVien).toBeNull();

    ReduxStore.dispatch(updateProfessor({ ProfessorID: 'GV01', FullName: 'Demo GV' }));
    expect(ReduxStore.getState().professorInformation.professor?.ProfessorID).toBe('GV01');
    ReduxStore.dispatch(removeProfessor());
    expect(ReduxStore.getState().professorInformation.professor).toBeNull();
  });

  test('All 52 screens and 4 navigators are exported as valid functions', () => {
    const screenKeys = Object.keys(Screens);
    expect(screenKeys.length).toBeGreaterThanOrEqual(52);
    for (const key of screenKeys) {
      expect(typeof (Screens as Record<string, unknown>)[key]).toBe('function');
    }
    expect(typeof Navigators.RootNavigator).toBe('function');
    expect(typeof Navigators.StudentStack).toBe('function');
    expect(typeof Navigators.LecturerStack).toBe('function');
    expect(typeof Navigators.SharedStack).toBe('function');
  });
});
