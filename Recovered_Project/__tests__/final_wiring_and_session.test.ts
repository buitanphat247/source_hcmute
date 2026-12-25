import axios from 'axios';
import {
  ENDPOINTS,
  attendanceApiClient,
  courseRegistrationApiClient,
  ensureTokenValid,
  mainApiClient,
  normalizeHttpError,
  setAuthTokenProvider,
} from '../src/api';
import { API_CONFIG, ENV } from '../src/config';
import { authRepository, initializeAuthInterceptorBridge } from '../src/repositories';
import { lecturerService, sessionStorageService, studentService } from '../src/services';
import {
  ReduxStore,
  logout,
  removeProfessor,
  removeStudent,
  updateProfessor,
  updateStudent,
  updateUser,
} from '../src/store';

describe('Final Client Wiring, Session Lifecycle, Interceptors & Retry Verification', () => {
  beforeEach(async () => {
    await sessionStorageService.clearSession();
    ReduxStore.dispatch(logout());
    ReduxStore.dispatch(removeStudent());
    ReduxStore.dispatch(removeProfessor());
    initializeAuthInterceptorBridge();
  });

  test('Separated Base URLs match configured ENV endpoints and wire each HTTP client', () => {
    expect(ENV.API_ENDPOINT).toMatch(/^https:\/\//);
    expect(ENV.COURSE_REGISTRATION_API_ENDPOINT).toMatch(/^https:\/\//);
    expect(ENV.ATTENDANCE_API_ENDPOINT).toMatch(/^https:\/\//);
    expect(ENV.ADMISSION_API_ENDPOINT).toMatch(/^https:\/\//);
    expect(ENV.EXTRA_API_ENDPOINT).toMatch(/^https:\/\//);

    expect(mainApiClient.defaults.baseURL).toBe(ENV.API_ENDPOINT);
    expect(courseRegistrationApiClient.defaults.baseURL).toBe(ENV.COURSE_REGISTRATION_API_ENDPOINT);
    expect(attendanceApiClient.defaults.baseURL).toBe(ENV.ATTENDANCE_API_ENDPOINT);
  });

  test('courseRegistrationApiClient attaches Origin, User-Agent, apiKey, clientId, and courseRegistrationToken', async () => {
    let capturedHeaders: Record<string, unknown> = {};
    ReduxStore.dispatch(
      updateUser({
        isAuthenticated: true,
        courseRegistrationToken: 'reg-token-xyz',
      })
    );

    const res = await courseRegistrationApiClient.post(
      ENDPOINTS.COURSE_REGISTRATION.CLASSES_ALLOW_REGIST,
      { ReqParam1: '1', ReqParam2: '2', ReqParam3: '3', ReqParam4: '4', ReqParam5: '5' },
      {
        adapter: async (config) => {
          capturedHeaders =
            typeof config.headers?.toJSON === 'function'
              ? (config.headers.toJSON() as Record<string, unknown>)
              : { ...(config.headers as Record<string, unknown>) };
          return {
            data: [],
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        },
      }
    );

    expect(res.status).toBe(200);
    expect(capturedHeaders.Accept).toBe('application/json');
    expect(capturedHeaders.Origin).toBe(ENV.COURSE_REGISTRATION_API_ENDPOINT);
    expect(capturedHeaders['User-Agent']).toBe(API_CONFIG.COURSE_REGISTRATION_USER_AGENT);
    expect(capturedHeaders.apiKey).toBe(ENV.COURSE_REGISTRATION_API_KEY);
    expect(capturedHeaders.clientId).toBe(ENV.COURSE_REGISTRATION_CLIENT_ID);
    expect(capturedHeaders.Authorization).toBe('Bearer reg-token-xyz');
  });

  test('Attendance service calls route through attendanceApiClient baseURL', async () => {
    const campus = await lecturerService.getAttendanceCampus();
    expect(Array.isArray(campus)).toBe(true);

    const checkin = await studentService.attendanceCheckinAsync({
      qrValue: 'QR-TEST',
      deviceId: 'dev-android',
      deviceName: 'Android',
      latitude: 10.85,
      longitude: 106.77,
      locationAddress: '',
    });
    expect(checkin).toBeDefined();
  });

  test('AsyncStorage session sign-in, restore, and full multi-slice sign-out', async () => {
    const role = await authRepository.signInWithPassword('SV23001', 'secret-pass');
    expect(role).toBe('SV');

    await sessionStorageService.saveCourseRegistrationToken('reg-persisted-tok');
    ReduxStore.dispatch(updateStudent({ StudentID: 'SV23001', FullName: 'SV Test' }));
    ReduxStore.dispatch(updateProfessor({ ProfessorID: 'GV001', FullName: 'GV Test' }));

    // Clear in-memory Redux auth to simulate cold restart, then hydrate from AsyncStorage
    ReduxStore.dispatch(logout());
    expect(ReduxStore.getState().userState.isAuthenticated).toBe(false);

    const restored = await authRepository.restorePersistedSession();
    expect(restored).toBe('SV');
    expect(ReduxStore.getState().userState.isAuthenticated).toBe(true);
    expect(ReduxStore.getState().userState.accessToken).toBe('mock-session-token-offline');
    expect(ReduxStore.getState().userState.courseRegistrationToken).toBe('reg-persisted-tok');

    // Sign out must clear AsyncStorage + all 4 slices
    await authRepository.signOutAndClear();
    expect(ReduxStore.getState().userState.isAuthenticated).toBe(false);
    expect(ReduxStore.getState().studentInformation.sinhVien).toBeNull();
    expect(ReduxStore.getState().professorInformation.professor).toBeNull();
    expect(await sessionStorageService.loadSession()).toBeNull();
    expect(await sessionStorageService.loadCourseRegistrationToken()).toBeNull();
  });

  test('Single-flight 401 token refresh, 503 retry, and normalizeHttpError behave accurately', async () => {
    let refreshCount = 0;
    let expiredCalls = 0;
    setAuthTokenProvider({
      getAccessToken: () => 'expired-token',
      getCourseRegistrationToken: () => null,
      refreshAccessToken: async () => {
        refreshCount += 1;
        await new Promise((r) => setTimeout(r, 20));
        return 'fresh-token';
      },
      onSessionExpired: () => {
        expiredCalls += 1;
      },
    });

    const [t1, t2] = await Promise.all([ensureTokenValid(), ensureTokenValid()]);
    expect(t1).toBe('fresh-token');
    expect(t2).toBe('fresh-token');
    expect(refreshCount).toBe(1);

    // Verify 401 -> refresh -> retry succeeds on mainApiClient
    let attempts401 = 0;
    const retryRes = await mainApiClient.get('/test-refresh', {
      adapter: async (cfg) => {
        attempts401 += 1;
        if (attempts401 === 1) {
          throw { isAxiosError: true, config: cfg, response: { status: 401, data: {} } };
        }
        return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config: cfg };
      },
    });
    expect(retryRes.data).toEqual({ ok: true });
    expect(attempts401).toBe(2);

    // Verify 503 retries up to MAX_503_RETRIES (2) then succeeds on 3rd attempt
    let attempts503 = 0;
    const res503 = await mainApiClient.get('/test-503', {
      adapter: async (cfg) => {
        attempts503 += 1;
        if (attempts503 <= 2) {
          throw { isAxiosError: true, config: cfg, response: { status: 503, data: {} } };
        }
        return { data: { recovered: true }, status: 200, statusText: 'OK', headers: {}, config: cfg };
      },
    });
    expect(res503.data).toEqual({ recovered: true });
    expect(attempts503).toBe(3);

    // Verify onSessionExpired fires when refresh fails on second 401
    setAuthTokenProvider({
      getAccessToken: () => 'bad-token',
      getCourseRegistrationToken: () => null,
      refreshAccessToken: async () => null,
      onSessionExpired: () => {
        expiredCalls += 1;
      },
    });
    await expect(
      mainApiClient.get('/test-expired', {
        adapter: async (cfg) => {
          throw { isAxiosError: true, config: cfg, response: { status: 401, data: {} } };
        },
      })
    ).rejects.toThrow();
    expect(expiredCalls).toBe(1);

    const normalized503 = normalizeHttpError(
      new axios.AxiosError('Service Unavailable', 'ERR_BAD_RESPONSE', undefined, undefined, {
        status: 503,
        statusText: 'Service Unavailable',
        headers: {},
        config: {} as never,
        data: {},
      }),
      '/api/test',
      'default'
    );
    expect(normalized503.payload.status).toBe(503);
    expect(normalized503.payload.type).toBe('serviceUnavailable');

    const normalized500 = normalizeHttpError(
      new axios.AxiosError('Internal Server Error', 'ERR_BAD_RESPONSE', undefined, undefined, {
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: {} as never,
        data: { Message: 'Server busy' },
      }),
      '/api/test',
      'default'
    );
    expect(normalized500.payload.status).toBe(500);
    expect(normalized500.payload.message).toBe('Server busy');

    const normalizedNet = normalizeHttpError(new Error('Offline'));
    expect(normalizedNet.payload.type).toBe('networkError');
  });
});

