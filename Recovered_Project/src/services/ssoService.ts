import { Linking } from 'react-native';
import {
  loginLecturerAdfs,
  loginOffice365,
  loginStudentOAuth,
  loginWithPscSSO,
  logoutWithPscSSO,
  updateGoogleOAuthToken,
} from './authService';
import type { AuthTokenResponse } from '../types';

export type SsoProviderType =
  | 'NEU_OFFICE365'
  | 'VHU_OFFICE365'
  | 'HUFLIT_OFFICE365'
  | 'GOOGLE'
  | 'ADFS'
  | 'PSC_SSO';

export interface SsoRuntimeConfig {
  studentIssuer: string;
  lecturerIssuer: string;
  studentOfficeClientId: string;
  lecturerOfficeClientId: string;
  ssoRedirectUrl: string;
  googleWebClientId: string;
}

const DEFAULT_SSO_CONFIG: SsoRuntimeConfig = {
  studentIssuer: '',
  lecturerIssuer: '',
  studentOfficeClientId: '',
  lecturerOfficeClientId: '',
  ssoRedirectUrl: 'psctelecom.uis.universal.hcmute://oauthredirect',
  googleWebClientId: '',
};

/**
 * OAuth / SSO integration service reconstructed from Metro Module 2087 & Module 2042.
 * Supports NEU/VHU/HUFLIT Office365, Google Sign-In, ADFS, and PSC PKCE SSO flows.
 */
export const ssoService = {
  getConfig(overrides?: Partial<SsoRuntimeConfig>): SsoRuntimeConfig {
    return { ...DEFAULT_SSO_CONFIG, ...overrides };
  },

  buildOffice365AuthorizeUrl(
    clientId: string,
    redirectUri: string,
    tenant = 'common',
    scopes: string[] = ['openid', 'profile', 'email', 'User.Read']
  ): string {
    const query = new URLSearchParams({
      client_id: clientId,
      response_type: 'token id_token',
      redirect_uri: redirectUri,
      scope: scopes.join(' '),
      response_mode: 'fragment',
    });
    return `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/authorize?${query.toString()}`;
  },

  buildPscSsoAuthorizeUrl(
    issuer: string,
    clientId: string,
    redirectUri: string,
    codeChallenge: string,
    state: string
  ): string {
    const cleanIssuer = issuer.replace(/\/$/, '');
    const query = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid profile email',
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      state,
    });
    return `${cleanIssuer}/connect/authorize?${query.toString()}`;
  },

  async launchExternalAuthorizeUrl(authorizeUrl: string): Promise<boolean> {
    if (!authorizeUrl) {
      return false;
    }
    const supported = await Linking.canOpenURL(authorizeUrl);
    if (!supported) {
      return false;
    }
    await Linking.openURL(authorizeUrl);
    return true;
  },

  async exchangeProviderToken(
    provider: SsoProviderType,
    tokenOrPayload: string | { code: string; originUrlRedirect: string; codeVerifier: string }
  ): Promise<AuthTokenResponse> {
    if (provider === 'PSC_SSO') {
      if (typeof tokenOrPayload === 'string') {
        throw new Error('PSC SSO requires code, originUrlRedirect, and codeVerifier.');
      }
      return loginWithPscSSO(tokenOrPayload);
    }

    const token = typeof tokenOrPayload === 'string' ? tokenOrPayload : tokenOrPayload.code;
    switch (provider) {
      case 'NEU_OFFICE365':
      case 'VHU_OFFICE365':
        return loginStudentOAuth(token);
      case 'HUFLIT_OFFICE365':
        return loginOffice365(token);
      case 'ADFS':
        return loginLecturerAdfs(token);
      case 'GOOGLE':
        return updateGoogleOAuthToken(token);
      default:
        return loginStudentOAuth(token);
    }
  },

  async revokePscSsoSession(idToken: string): Promise<unknown> {
    if (!idToken) {
      return null;
    }
    return logoutWithPscSSO(idToken);
  },

  parseCallbackUrl(url: string): {
    code?: string;
    idToken?: string;
    accessToken?: string;
    state?: string;
  } {
    const pick = (name: string): string | undefined => {
      const m = url.match(new RegExp(`[?#&]${name}=([^&#]+)`));
      return m?.[1] ? decodeURIComponent(m[1]) : undefined;
    };
    return {
      code: pick('code'),
      idToken: pick('id_token'),
      accessToken: pick('access_token'),
      state: pick('state'),
    };
  },
};

