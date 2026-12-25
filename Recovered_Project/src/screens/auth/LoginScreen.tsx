import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { BaseButton, showToast } from '../../components';
import { ENV } from '../../config';
import { useBoolean } from '../../hooks';
import { authRepository } from '../../repositories';
import { sessionStorageService, ssoService } from '../../services';
import type { RootStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2086 (LoginScreen) + Module 2087 (SSO buttons) + Module 2042
 */
export function LoginScreen(): React.ReactElement {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const showPassword = useBoolean(false);
  const currentLang = i18n.language === 'en-US' ? 'en-US' : 'vi';

  const handleToggleLang = (nextLang: 'vi' | 'en-US') => {
    void i18n.changeLanguage(nextLang);
    void sessionStorageService.saveLanguage(nextLang).catch(() => undefined);
  };

  const handleSignIn = async () => {
    const userToUse = username.trim();
    if (!userToUse || !password) {
      setErrorMsg('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const role = await authRepository.signInWithPassword(userToUse, password);
      navigation.replace(role === 'GV' ? 'LecturerStack' : 'StudentStack');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tài khoản hoặc mật khẩu không đúng.';
      setErrorMsg(msg);
      showToast({ type: 'error', text1: 'Đăng nhập thất bại', text2: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleSsoLaunch = async (provider: 'office365' | 'adfs' | 'google' | 'psc_sso' = 'office365') => {
    const cfg = ssoService.getConfig();
    if (provider === 'office365' && cfg.studentOfficeClientId) {
      const url = ssoService.buildOffice365AuthorizeUrl(cfg.studentOfficeClientId, cfg.ssoRedirectUrl);
      await ssoService.launchExternalAuthorizeUrl(url);
      return;
    }
    if (provider === 'psc_sso' && cfg.studentIssuer && cfg.studentOfficeClientId) {
      const url = ssoService.buildPscSsoAuthorizeUrl(
        cfg.studentIssuer,
        cfg.studentOfficeClientId,
        cfg.ssoRedirectUrl,
        'pkce-challenge',
        'sso-state'
      );
      await ssoService.launchExternalAuthorizeUrl(url);
      return;
    }
    if (provider === 'office365' && username.trim() && password) {
      setLoading(true);
      try {
        const role = await authRepository.signInWithOAuthProvider(
          'microsoft_credentials',
          username.trim(),
          password
        );
        navigation.replace(role === 'GV' ? 'LecturerStack' : 'StudentStack');
      } catch (err) {
        showToast({
          type: 'error',
          text1: 'Office 365',
          text2: err instanceof Error ? err.message : 'Không thể xác thực Office 365.',
        });
      } finally {
        setLoading(false);
      }
      return;
    }
    if ((provider === 'adfs' || provider === 'google') && username.trim()) {
      setLoading(true);
      try {
        const role = await authRepository.signInWithOAuthProvider(provider, username.trim());
        navigation.replace(role === 'GV' ? 'LecturerStack' : 'StudentStack');
      } catch (err) {
        showToast({
          type: 'error',
          text1: provider.toUpperCase(),
          text2: err instanceof Error ? err.message : 'Chưa có OAuth token hợp lệ.',
        });
      } finally {
        setLoading(false);
      }
      return;
    }
    showToast({
      type: 'info',
      text1: 'Cổng đăng nhập SSO',
      text2: 'Yêu cầu cấu hình Client ID hoặc đăng nhập qua liên kết SSO.',
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('appName')}</Text>
      <Text style={styles.subtitle}>{t('universityName')}</Text>
      <Text style={styles.endpointCaption}>
        {t('serverLabel')}: {ENV.API_ENDPOINT}
      </Text>

      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        placeholder={t('usernamePlaceholder')}
        placeholderTextColor={Colors.neutral.textSecondary}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder={t('passwordPlaceholder')}
        placeholderTextColor={Colors.neutral.textSecondary}
        secureTextEntry={!showPassword.value}
      />
      <Pressable onPress={showPassword.toggle} style={styles.togglePwdBtn}>
        <Text style={styles.linkText}>
          {showPassword.value ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        </Text>
      </Pressable>

      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
      {loading ? <ActivityIndicator size="small" color={Colors.primary.p900} /> : null}

      <BaseButton title={t('login')} onPress={() => void handleSignIn()} loading={loading} />

      <Pressable style={styles.ssoBtn} onPress={() => void handleSsoLaunch('office365')}>
        <Text style={styles.ssoText}>{t('ssoLogin')}</Text>
      </Pressable>

      <View style={styles.ssoSecondaryRow}>
        <Pressable style={styles.ssoChip} onPress={() => void handleSsoLaunch('adfs')}>
          <Text style={styles.ssoChipText}>ADFS (GV)</Text>
        </Pressable>
        <Pressable style={styles.ssoChip} onPress={() => void handleSsoLaunch('google')}>
          <Text style={styles.ssoChipText}>Google OAuth</Text>
        </Pressable>
        <Pressable style={styles.ssoChip} onPress={() => void handleSsoLaunch('psc_sso')}>
          <Text style={styles.ssoChipText}>PSC SSO</Text>
        </Pressable>
      </View>

      <View style={styles.linksRow}>
        <Pressable onPress={() => navigation.navigate('ForgotPasswordScreen')}>
          <Text style={styles.linkText}>{t('forgotPassword')}</Text>
        </Pressable>
        <Pressable onPress={() => handleToggleLang(currentLang === 'vi' ? 'en-US' : 'vi')}>
          <Text style={styles.linkText}>{currentLang === 'vi' ? 'EN' : 'VI'}</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('AdmissionLoginScreen')}>
          <Text style={styles.linkText}>{t('admissionPortal')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: Colors.neutral.background,
    gap: 12,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    color: Colors.primary.p900,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.neutral.textSecondary,
    textAlign: 'center',
  },
  endpointCaption: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.neutral.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.neutral.textPrimary,
  },
  errorText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.secondary.s800,
  },
  ssoBtn: {
    backgroundColor: '#d83b01',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ssoText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.neutral.white,
  },
  togglePwdBtn: {
    alignSelf: 'flex-end',
  },
  ssoSecondaryRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  ssoChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.primary.p300,
    backgroundColor: Colors.primary.p50,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  ssoChipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.primary.p900,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  linkText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.primary.p900,
  },
});
