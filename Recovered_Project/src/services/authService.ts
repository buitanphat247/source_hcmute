import {
  AxiosRefreshTokenInstance,
  ENDPOINTS,
  commonCourseRegistrationPost,
  commonGet,
  commonPost,
} from '../api';
import { ENV } from '../config';
import type {
  AuthTokenResponse,
  ChangePasswordRequest,
  DeleteDeviceTokenRequest,
  DeviceTokenRequest,
  ForgotPasswordRequest,
  LoginCredentialsRequest,
  LogoutSsoRequest,
  OAuthTokenRequest,
  OfficeTokenUpdateRequest,
  PscSsoLoginRequest,
} from '../types';

/**
 * Reconstructed 1:1 from Metro Module 2042 & Module 1117 (API_CONTRACTS_VERIFIED.json)
 */
export async function loginWithCredentials(username: string, password: string): Promise<AuthTokenResponse> {
  const payload: LoginCredentialsRequest = { UserName: username, Password: password };
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.AUTH_PSC, payload);
}

export async function refreshToken(username: string, password: string): Promise<AuthTokenResponse> {
  const payload: LoginCredentialsRequest = { UserName: username, Password: password };
  const response = await AxiosRefreshTokenInstance.post<AuthTokenResponse>(
    ENDPOINTS.AUTH.AUTH_PSC,
    payload,
    { headers: { Authorization: undefined } }
  );
  return response.data;
}

export async function loginStudentOAuth(token: string): Promise<AuthTokenResponse> {
  const payload: OAuthTokenRequest = { Token: token };
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.AUTH_OFFICE, payload);
}

export async function loginOffice365(token: string): Promise<AuthTokenResponse> {
  const payload: OAuthTokenRequest = { Token: token };
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.AUTH_OFFICE_LOWER, payload);
}

export async function loginLecturerAdfs(token: string): Promise<AuthTokenResponse> {
  const payload: OAuthTokenRequest = { Token: token };
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.AUTH_ADFS, payload);
}

export async function updateGoogleOAuthToken(token: string): Promise<AuthTokenResponse> {
  const payload: OAuthTokenRequest = { Token: token };
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.AUTH_GOOGLE, payload);
}

export async function loginWithPscSSO(payload: PscSsoLoginRequest): Promise<AuthTokenResponse> {
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.AUTHENTICATE_SSO, payload);
}

export async function logoutWithPscSSO(idToken: string): Promise<unknown> {
  const payload: LogoutSsoRequest = { IdToken: idToken };
  return commonPost(ENDPOINTS.AUTH.LOGOUT_SSO, payload);
}

export async function updateMicrosoftOfficeToken(
  username: string,
  password: string
): Promise<AuthTokenResponse> {
  const payload: OfficeTokenUpdateRequest = { username, password };
  return commonPost<AuthTokenResponse>(ENDPOINTS.AUTH.OFFICE_TOKEN, payload);
}

export async function getRefreshToken(): Promise<string> {
  return commonGet<string>(ENDPOINTS.AUTH.GET_REFRESH_TOKEN);
}

export async function authenticateCourseRegistration(token: string): Promise<AuthTokenResponse> {
  const payload: OAuthTokenRequest = { Token: token };
  return commonCourseRegistrationPost<AuthTokenResponse>(
    ENDPOINTS.AUTH.AUTHENTICATE_PORTAL,
    payload,
    {
      headers: {
        Accept: 'application/json',
        Origin: ENV.COURSE_REGISTRATION_API_ENDPOINT,
        apiKey: ENV.COURSE_REGISTRATION_API_KEY,
        clientId: ENV.COURSE_REGISTRATION_CLIENT_ID,
      },
    }
  );
}

export async function forgotPassword(payload: ForgotPasswordRequest): Promise<unknown> {
  return commonPost(ENDPOINTS.AUTH.RESET_PASSWORD, payload);
}

export async function changePassword(payload: ChangePasswordRequest): Promise<unknown> {
  return commonPost(ENDPOINTS.AUTH.CHANGE_PASSWORD, payload);
}

export async function updateDeviceToken(payload: DeviceTokenRequest): Promise<unknown> {
  return commonPost(ENDPOINTS.AUTH.DEVICE_UPSERT, payload);
}

export async function deleteDeviceToken(payload: DeleteDeviceTokenRequest): Promise<unknown> {
  return commonPost(ENDPOINTS.AUTH.DEVICE_DELETE, payload);
}

export async function updateNotificationReadStatus(id: string): Promise<unknown> {
  return commonGet(ENDPOINTS.AUTH.UPDATE_MESSAGE_STATUS(id));
}
