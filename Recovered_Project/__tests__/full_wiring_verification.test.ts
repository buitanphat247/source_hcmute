import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as Screens from '../src/screens';
import * as Navigators from '../src/navigation';
import { ENDPOINTS } from '../src/api';
import { ReduxStore } from '../src/store';

const PROJ = path.resolve(__dirname, '..');

describe('Full 8-Dimension Screen, Navigator, API, State, Hook & Lifecycle Wiring Verification', () => {
  test('audit_full_wiring.mjs reports 0 gaps across all 21 checks', () => {
    execFileSync(process.execPath, [path.join(PROJ, 'scripts', 'audit_full_wiring.mjs')], {
      cwd: PROJ,
      stdio: 'pipe',
    });
    const audit = JSON.parse(
      fs.readFileSync(path.join(PROJ, 'FULL_WIRING_AUDIT.json'), 'utf8')
    ) as {
      totals: Record<string, number>;
      summary: Record<string, number>;
    };

    for (const [metric, count] of Object.entries(audit.summary)) {
      expect({ metric, count }).toEqual({ metric, count: 0 });
    }
    expect(audit.totals.total_src_screens).toBe(70);
    expect(audit.totals.total_redux_slices).toBe(4);
  });

  test('All 70 screen exports resolve and all 4 Redux slices exist on ReduxStore', () => {
    expect(Object.keys(Screens).length).toBe(70);
    expect(typeof Navigators.RootNavigator).toBe('function');
    expect(typeof Navigators.StudentStack).toBe('function');
    expect(typeof Navigators.LecturerStack).toBe('function');
    expect(typeof Navigators.SharedStack).toBe('function');

    const state = ReduxStore.getState();
    expect(state).toHaveProperty('appConfig');
    expect(state).toHaveProperty('userState');
    expect(state).toHaveProperty('studentInformation');
    expect(state).toHaveProperty('professorInformation');
  });

  test('SignalR /hubs/attendance cleanup and logout device cleanup are present', () => {
    expect(ENDPOINTS.ATTENDANCE.SIGNALR_HUB).toBe('/hubs/attendance');

    const qrScreen = fs.readFileSync(
      path.join(PROJ, 'src', 'screens', 'lecturer', 'LecturerTakeQRAttendanceScreen.tsx'),
      'utf8'
    );
    expect(qrScreen).toContain('attendanceSignalRClient.connect(');
    expect(qrScreen).toContain('attendanceSignalRClient.disconnect()');

    const authRepo = fs.readFileSync(
      path.join(PROJ, 'src', 'repositories', 'authRepository.ts'),
      'utf8'
    );
    expect(authRepo).toContain('deleteDeviceToken(');
    expect(authRepo).toContain('clearSession()');
    expect(authRepo).toContain('logout()');
    expect(authRepo).toContain('removeUser()');
    expect(authRepo).toContain('removeStudent()');
    expect(authRepo).toContain('removeProfessor()');
  });
});

