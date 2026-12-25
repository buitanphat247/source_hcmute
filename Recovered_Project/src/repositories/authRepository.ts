import { Platform } from 'react-native';
import { setAuthTokenProvider } from '../api';
import { rootNavigate, rootReset } from '../navigation/navigationRef';
import {
  deleteDeviceToken,
  getRefreshToken,
  loginLecturerAdfs,
  loginOffice365,
  loginStudentOAuth,
  loginWithCredentials,
  loginWithPscSSO,
  logoutWithPscSSO,
  refreshToken,
  sessionStorageService,
  ssoService,
  updateDeviceToken,
  updateGoogleOAuthToken,
  updateMicrosoftOfficeToken,
} from '../services';
import {
  ReduxStore,
  appStateFinish,
  completeUpdateHomeFeature,
  login,
  logout,
  removeProfessor,
  removeStudent,
  removeUser,
  updateUser,
} from '../store';
import type { AppRole, AuthTokenResponse } from '../types';

function clearSessionStateAndNavigate(): void {
  ReduxStore.dispatch(logout());
  ReduxStore.dispatch(removeUser());
  ReduxStore.dispatch(removeStudent());
  ReduxStore.dispatch(removeProfessor());
  ReduxStore.dispatch(completeUpdateHomeFeature());
  ReduxStore.dispatch(appStateFinish());
  void sessionStorageService.clearSession().catch(() => undefined);
  rootReset('LoginScreen');
}

/**
 * Connects Redux userState, persisted session storage & authService to Axios interceptors (M1119 + M2042).
 */
export function initializeAuthInterceptorBridge(): void {
  setAuthTokenProvider({
    getAccessToken: () => ReduxStore.getState().userState.accessToken ?? null,
    getCourseRegistrationToken: () =>
      ReduxStore.getState().userState.courseRegistrationToken ?? null,
    refreshAccessToken: async () => {
      try {
        const storedCreds = await sessionStorageService.loadCredentials().catch(() => null);
        const refreshed = storedCreds?.username && storedCreds?.password
          ? await refreshToken(storedCreds.username, storedCreds.password)
          : await getRefreshToken();

        const nextToken =
          typeof refreshed === 'string'
            ? refreshed
            : (refreshed as { Token?: string } | null)?.Token;
        const nextRefreshToken =
          typeof refreshed === 'object' && refreshed !== null
            ? (refreshed as { RefreshToken?: string }).RefreshToken
            : undefined;

        if (nextToken) {
          ReduxStore.dispatch(
            updateUser({
              accessToken: nextToken,
              ...(nextRefreshToken ? { refreshToken: nextRefreshToken } : {}),
            })
          );
          const current = ReduxStore.getState().userState;
          if (current.isAuthenticated) {
            await sessionStorageService
              .saveSession({
                id: current.userId,
                fullName: current.displayName,
                role: current.role === 'GV' ? 'GV' : 'SV',
                token: nextToken,
                refreshToken: nextRefreshToken ?? current.refreshToken ?? '',
                courseRegistrationToken: current.courseRegistrationToken,
              })
              .catch(() => undefined);
          }
          return nextToken;
        }
      } catch {
        return null;
      }
      return null;
    },
    onSessionExpired: () => {
      clearSessionStateAndNavigate();
    },
  });
}

async function applyAuthSuccess(
  res: AuthTokenResponse,
  fallbackId: string,
  meta?: { isSso?: boolean; idToken?: string }
): Promise<AppRole> {
  const role: AppRole = res.Role ?? (fallbackId.toUpperCase().startsWith('GV') ? 'GV' : 'SV');
  const userId = res.UserID || fallbackId;
  const displayName = res.FullName || fallbackId;
  ReduxStore.dispatch(
    login({
      role,
      displayName,
      userId,
      accessToken: res.Token,
      refreshToken: res.RefreshToken,
    })
  );
  if (res.Token) {
    await sessionStorageService
      .saveSession({
        id: userId,
        fullName: displayName,
        role: role === 'GV' ? 'GV' : 'SV',
        token: res.Token,
        refreshToken: res.RefreshToken ?? '',
        isSso: meta?.isSso,
        idToken: meta?.idToken,
      })
      .catch(() => undefined);
  }
  return role;
}

export const authRepository = {
  async signInWithPassword(username: string, password: string): Promise<AppRole> {
    const res = await loginWithCredentials(username, password);
    const role = await applyAuthSuccess(res, username);
    await sessionStorageService.saveCredentials({ username, password }).catch(() => undefined);
    await updateDeviceToken({
      DeviceId: `${Platform.OS}-device`,
      DeviceToken: res.Token ?? '',
    }).catch(() => undefined);
    return role;
  },

  async signInWithOAuthProvider(
    provider: 'student_office' | 'office365' | 'adfs' | 'google' | 'microsoft_credentials',
    tokenOrUsername: string,
    password?: string
  ): Promise<AppRole> {
    let res: AuthTokenResponse;
    if (provider === 'student_office') {
      res = await loginStudentOAuth(tokenOrUsername);
    } else if (provider === 'office365') {
      res = await loginOffice365(tokenOrUsername);
    } else if (provider === 'adfs') {
      res = await loginLecturerAdfs(tokenOrUsername);
    } else if (provider === 'google') {
      res = await updateGoogleOAuthToken(tokenOrUsername);
    } else {
      res = await updateMicrosoftOfficeToken(tokenOrUsername, password ?? '');
    }
    return applyAuthSuccess(res, provider.toUpperCase(), { isSso: true });
  },

  async handleDeepLinkUrl(url: string): Promise<void> {
    const parsed = ssoService.parseCallbackUrl(url);
    if (parsed.code) {
      const cfg = ssoService.getConfig();
      const res = await loginWithPscSSO({
        code: parsed.code,
        originUrlRedirect: cfg.ssoRedirectUrl,
        codeVerifier: '',
      });
      const role = await applyAuthSuccess(res, 'SSO-USER', { isSso: true });
      rootReset(role === 'GV' ? 'LecturerStack' : 'StudentStack');
      return;
    }
    if (parsed.idToken) {
      const role = await this.signInWithOAuthProvider('student_office', parsed.idToken);
      rootReset(role === 'GV' ? 'LecturerStack' : 'StudentStack');
      return;
    }
    const qScreen = url.match(/[?&]screen=([^&]+)/)?.[1];
    if (qScreen === 'NotificationScreen') {
      rootNavigate('SharedStack');
    }
  },

  async registerDeviceForSession(deviceToken: string): Promise<void> {
    await updateDeviceToken({
      DeviceId: `${Platform.OS}-device`,
      DeviceToken: deviceToken,
    }).catch(() => undefined);
  },

  async restorePersistedSession(): Promise<AppRole | null> {
    const session = await sessionStorageService.loadSession().catch(() => null);
    if (!session?.token) {
      return null;
    }
    ReduxStore.dispatch(
      login({
        role: session.role,
        displayName: session.fullName,
        userId: session.id,
        accessToken: session.token,
        refreshToken: session.refreshToken,
        courseRegistrationToken: session.courseRegistrationToken,
      })
    );
    return session.role;
  },

  async signOutAndClear(): Promise<void> {
    const session = await sessionStorageService.loadSession().catch(() => null);
    await deleteDeviceToken({ DeviceId: `${Platform.OS}-device` }).catch(() => undefined);
    if (session?.isSso && session.idToken) {
      await logoutWithPscSSO(session.idToken).catch(() => undefined);
    }
    ReduxStore.dispatch(logout());
    ReduxStore.dispatch(removeUser());
    ReduxStore.dispatch(removeStudent());
    ReduxStore.dispatch(removeProfessor());
    ReduxStore.dispatch(completeUpdateHomeFeature());
    ReduxStore.dispatch(appStateFinish());
    await sessionStorageService.clearSession().catch(() => undefined);
    rootReset('LoginScreen');
  },
};
