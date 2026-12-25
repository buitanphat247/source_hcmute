import {
  ReduxStore,
  appStateFinish,
  appStateInitialize,
  login,
  logout,
  updateBiometryEnabled,
} from '../src/store';
import {
  fetchMockAttendanceStudents,
  fetchMockExamSchedule,
  fetchMockInvoices,
  fetchMockNotifications,
  fetchMockQRCodes,
  fetchMockSchedule,
  fetchMockTeachingCourses,
  fetchMockTranscript,
} from '../src/services';
import { Colors, Fonts, i18n } from '../src/utils';

describe('Recovered_Project Core Verification', () => {
  test('Theme palette and fonts match BuildConfig and assets', () => {
    expect(Colors.primary.p900).toBe('#0072bc');
    expect(Colors.secondary.s900).toBe('#ed1c24');
    expect(Fonts.regular).toBe('SourceSans3-Regular');
    expect(Fonts.bold).toBe('SourceSans3-Bold');
  });

  test('Redux store transitions appConfig and userState', () => {
    ReduxStore.dispatch(appStateInitialize());
    expect(ReduxStore.getState().appConfig.isInitializing).toBe(true);

    ReduxStore.dispatch(appStateFinish());
    expect(ReduxStore.getState().appConfig.isInitializing).toBe(false);

    ReduxStore.dispatch(updateBiometryEnabled(true));
    expect(ReduxStore.getState().appConfig.isBiometryEnabled).toBe(true);

    ReduxStore.dispatch(login({ role: 'SV', displayName: 'Test SV', userId: 'SV01' }));
    expect(ReduxStore.getState().userState.isAuthenticated).toBe(true);
    expect(ReduxStore.getState().userState.role).toBe('SV');

    ReduxStore.dispatch(logout());
    expect(ReduxStore.getState().userState.isAuthenticated).toBe(false);
    expect(ReduxStore.getState().userState.role).toBe('guest');
  });

  test('i18n supports vi and en-US', async () => {
    await i18n.changeLanguage('vi');
    expect(i18n.t('appName')).toBe('MY HCMUTE');
    await i18n.changeLanguage('en-US');
    expect(i18n.t('login')).toBe('Sign In');
  });

  test('Mock services return valid structured data', async () => {
    const [sched, exams, transcript, invoices, qr, notifs, courses, attendance] =
      await Promise.all([
        fetchMockSchedule(),
        fetchMockExamSchedule(),
        fetchMockTranscript(),
        fetchMockInvoices(),
        fetchMockQRCodes('HD-DEMO-001'),
        fetchMockNotifications(),
        fetchMockTeachingCourses(),
        fetchMockAttendanceStudents(),
      ]);

    expect(sched.length).toBeGreaterThan(0);
    expect(exams.length).toBeGreaterThan(0);
    expect(transcript.length).toBeGreaterThan(0);
    expect(invoices.length).toBeGreaterThan(0);
    expect(qr[0].id).toBe('HD-DEMO-001');
    expect(notifs.length).toBeGreaterThan(0);
    expect(courses.length).toBeGreaterThan(0);
    expect(attendance.length).toBeGreaterThan(0);
  });
});

