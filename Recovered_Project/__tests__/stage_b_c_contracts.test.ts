import * as Screens from '../src/screens';
import * as Navigators from '../src/navigation';
import {
  AttendanceSignalRClient,
  courseRegistrationService,
  lecturerService,
  sessionStorageService,
  ssoService,
  studentService,
} from '../src/services';
import { hasTenantCapability, isAdmissionEnabled, isTruthyConfig } from '../src/utils';
import { ENDPOINTS } from '../src/api';

describe('Stage B & C Reconstructed Capabilities, Persistence, SignalR & All 70 Screens', () => {
  test('All 70 screen exports and 4 navigators resolve to valid components', () => {
    const keys = Object.keys(Screens);
    expect(keys.length).toBe(70);
    for (const k of keys) {
      expect(typeof (Screens as Record<string, unknown>)[k]).toBe('function');
    }
    expect(typeof Navigators.RootNavigator).toBe('function');
    expect(typeof Navigators.StudentStack).toBe('function');
    expect(typeof Navigators.LecturerStack).toBe('function');
    expect(typeof Navigators.SharedStack).toBe('function');
  });

  test('Tenant capability flags (M2046) match UKH and YU rules', () => {
    expect(hasTenantCapability('UKH', 'admission.online')).toBe(true);
    expect(hasTenantCapability('HCMUTE', 'admission.online')).toBe(false);
    expect(hasTenantCapability('YU', 'schedule.groupByShift')).toBe(true);
    expect(hasTenantCapability('YU', 'schedule.scheduleWithEvent')).toBe(true);
    expect(isTruthyConfig('true')).toBe(true);
    expect(isTruthyConfig(true)).toBe(true);
    expect(isTruthyConfig('false')).toBe(false);
    expect(isAdmissionEnabled('UKH', 'true')).toBe(true);
    expect(isAdmissionEnabled('HCMUTE', 'true')).toBe(false);
  });

  test('Persistent session storage saves, loads, and clears cleanly', async () => {
    await sessionStorageService.saveSession({
      id: 'SV23001',
      fullName: 'Nguyen Van A',
      role: 'SV',
      token: 'tok-123',
      refreshToken: 'ref-456',
    });
    const loaded = await sessionStorageService.loadSession();
    expect(loaded?.id).toBe('SV23001');
    expect(loaded?.token).toBe('tok-123');

    await sessionStorageService.setBiometryEnabled(true);
    expect(await sessionStorageService.isBiometryEnabled()).toBe(true);

    await sessionStorageService.saveLanguage('vi');
    expect(await sessionStorageService.loadLanguage()).toBe('vi');

    await sessionStorageService.clearSession();
    expect(await sessionStorageService.loadSession()).toBeNull();
  });

  test('SSO URL builders and SignalR client construct valid URLs', () => {
    const o365 = ssoService.buildOffice365AuthorizeUrl('cid-123', 'psctelecom.uis://cb');
    expect(o365).toContain('login.microsoftonline.com');
    expect(o365).toContain('client_id=cid-123');

    const psc = ssoService.buildPscSsoAuthorizeUrl(
      'https://sso.example.edu.vn',
      'app-1',
      'psctelecom.uis://cb',
      'chal-1',
      'st-1'
    );
    expect(psc).toContain('/connect/authorize');
    expect(psc).toContain('code_challenge=chal-1');

    const hubClient = new AttendanceSignalRClient();
    const conn = hubClient.buildConnection('jwt-token', 'https://attendance.example.edu.vn');
    expect(conn).toBeDefined();
    expect(ENDPOINTS.ATTENDANCE.SIGNALR_HUB).toBe('/hubs/attendance');
  });

  test('Decoded pass-through POST & tenant delete/feedback endpoints execute without contract errors', async () => {
    await expect(
      studentService.attendanceCheckinAsync({
        qrValue: 'QR-DATA',
        deviceId: 'dev-1',
        deviceName: 'Pixel',
        latitude: 10.85,
        longitude: 106.77,
        locationAddress: '',
      })
    ).resolves.toBeDefined();

    await expect(
      studentService.deleteTuitionFeeExtension({
        YearStudy: '2025-2026',
        TermId: 'HK1',
        DotGiaHan: '1',
      })
    ).resolves.toBeDefined();

    await expect(
      studentService.registConfirmingOrder({
        ConfirmingOrderID: 'GXN01',
        RegistNumb: 1,
        YearStudy: '2025-2026',
        TermID: 'HK1',
      })
    ).resolves.toBeDefined();

    await expect(
      studentService.registAcademicTranscript({
        ConfirmingOrderID: 'BD01',
        SoLuong: 1,
        MaLyDo: 'LD01',
        CampusID: 'CS1',
      })
    ).resolves.toBeDefined();

    await expect(
      studentService.submitGraduationDiscussion({
        p1: '0',
        p2: 'CX01',
        p3: 'DX01',
        p4: 'Phan hoi xet tot nghiep',
      })
    ).resolves.toBeDefined();

    await expect(
      lecturerService.submitCancelClassRegistration({
        weekscheduleId: 'WS01',
        note: 'Cong tac',
      })
    ).resolves.toBeDefined();

    await expect(
      lecturerService.submitLecturerRequestRoom({
        RegistDate: '25/12/2026',
        YearStudy: '2025-2026',
        TermId: 'HK1',
        RoomId: 'A2-301',
        LyDo: 'Day bu',
        PeriodID: 1,
        NumberOfPeriods: 3,
        BeginPeriod: 1,
        EndPeriod: 3,
        LyDoKhac: 'Day bu',
        SDT: '0901234567',
      })
    ).resolves.toBeDefined();

    await expect(
      courseRegistrationService.validateRegistration('SP01', [{ ScheduleStudyUnitID: 'SSU01' }])
    ).resolves.toBeDefined();
  });
});

