import React from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { ScreenScaffold } from '../../components';
import { useBiometry, useBiometryText } from '../../hooks';
import { authRepository } from '../../repositories';
import { sessionStorageService } from '../../services';
import { updateBiometryEnabled } from '../../store';
import type { SharedStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2131 (AccountScreen)
 */
export function AccountScreen(): React.ReactElement {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<SharedStackParamList>>();
  const { isBiometryEnabled } = useBiometry();
  const biometryLabel = useBiometryText();
  const currentLang = i18n.language === 'en-US' ? 'en-US' : 'vi';

  const setBiometry = (enabled: boolean) => {
    dispatch(updateBiometryEnabled(enabled));
    void sessionStorageService.setBiometryEnabled(enabled).catch(() => undefined);
  };

  const handleToggleBiometry = (nextValue: boolean) => {
    if (!nextValue) {
      Alert.alert(t('disableBiometryTitle'), t('disableBiometryConfirm'), [
        { text: t('cancel'), style: 'cancel' },
        { text: t('confirm'), onPress: () => setBiometry(false) },
      ]);
      return;
    }
    setBiometry(true);
  };

  const handleChangeLanguage = (nextLang: 'vi' | 'en-US') => {
    void i18n.changeLanguage(nextLang);
    void sessionStorageService.saveLanguage(nextLang).catch(() => undefined);
  };

  const handleLogout = () => {
    void authRepository.signOutAndClear();
  };

  return (
    <ScreenScaffold title={t('account')}>
      <Pressable style={styles.rowCard} onPress={() => navigation.navigate('ProfileScreen')}>
        <Text style={styles.rowTitle}>{t('profile')}</Text>
      </Pressable>

      <Pressable style={styles.rowCard} onPress={() => navigation.navigate('IDCardScreen')}>
        <Text style={styles.rowTitle}>{t('idCardShared')}</Text>
      </Pressable>

      <Pressable style={styles.rowCard} onPress={() => navigation.navigate('ChangePasswordScreen')}>
        <Text style={styles.rowTitle}>Đổi mật khẩu</Text>
      </Pressable>

      <View style={styles.rowCard}>
        <Text style={styles.rowTitle}>{biometryLabel || t('biometricLogin')}</Text>
        <Switch value={isBiometryEnabled} onValueChange={handleToggleBiometry} />
      </View>

      <View style={styles.rowCard}>
        <Text style={styles.rowTitle}>{t('language')}</Text>
        <View style={styles.langRow}>
          <Pressable
            style={[styles.langBtn, currentLang === 'vi' && styles.langBtnActive]}
            onPress={() => handleChangeLanguage('vi')}
          >
            <Text style={[styles.langText, currentLang === 'vi' && styles.langTextActive]}>
              VI
            </Text>
          </Pressable>
          <Pressable
            style={[styles.langBtn, currentLang === 'en-US' && styles.langBtnActive]}
            onPress={() => handleChangeLanguage('en-US')}
          >
            <Text style={[styles.langText, currentLang === 'en-US' && styles.langTextActive]}>
              EN
            </Text>
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>{t('logout')}</Text>
      </Pressable>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  rowCard: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.neutral.textPrimary,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
  },
  langBtn: {
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  langBtnActive: {
    backgroundColor: Colors.primary.p900,
    borderColor: Colors.primary.p900,
  },
  langText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.neutral.textPrimary,
  },
  langTextActive: {
    color: Colors.neutral.white,
  },
  logoutBtn: {
    backgroundColor: Colors.secondary.s700,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  logoutText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.neutral.white,
  },
});
