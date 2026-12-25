import React, { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { authRepository } from '../../repositories';
import { lecturerService, sessionStorageService, studentService } from '../../services';
import { ReduxStore } from '../../store';
import type { RootStackParamList } from '../../types';
import { Colors, Fonts, i18n } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2077 (SplashScreen):
 * Restores persisted token session & language preference, verifies profile,
 * and routes to StudentStack/LecturerStack or OnboardingScreen.
 */
export function SplashScreen(): React.ReactElement {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      try {
        const savedLang = await sessionStorageService.loadLanguage().catch(() => null);
        if (savedLang === 'vi' || savedLang === 'en-US') {
          await i18n.changeLanguage(savedLang).catch(() => undefined);
        }

        const restoredRole = await authRepository.restorePersistedSession();
        if (!mounted || !restoredRole) {
          if (mounted) navigation.replace('OnboardingScreen');
          return;
        }

        if (restoredRole === 'SV' || restoredRole === 'CSV') {
          await studentService.fetchStudentInformation().catch(() => null);
          if (mounted && ReduxStore.getState().userState.isAuthenticated) {
            navigation.replace('StudentStack');
            return;
          }
        } else if (restoredRole === 'GV') {
          await lecturerService.fetchProfessorInformation().catch(() => null);
          if (mounted && ReduxStore.getState().userState.isAuthenticated) {
            navigation.replace('LecturerStack');
            return;
          }
        }
      } catch {
        // Fall through to onboarding / login
      }
      if (mounted) {
        navigation.replace('OnboardingScreen');
      }
    };

    const timer = setTimeout(() => {
      void bootstrap();
    }, 300);
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/assets_logo_hcmute.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>MY HCMUTE</Text>
      <ActivityIndicator size="small" color={Colors.primary.p900} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.neutral.white,
  },
  logo: {
    width: 112,
    height: 112,
    marginBottom: 16,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: Colors.primary.p900,
  },
  loader: {
    marginTop: 20,
  },
});
