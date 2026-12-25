import { useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import { initializeAuthInterceptorBridge, authRepository } from '../repositories';
import { sessionStorageService } from '../services';
import {
  ReduxStore,
  appStateFinish,
  appStateInitialize,
  updateAppConfigs,
  updateBiometryEnabled,
  updateBiometrySupported,
} from '../store';
import { i18n } from '../utils';

/**
 * Reconstructed from Metro Module 491 (useAppStartup)
 */
export function useAppStartup(): void {
  useEffect(() => {
    let active = true;
    initializeAuthInterceptorBridge();
    ReduxStore.dispatch(appStateInitialize());
    ReduxStore.dispatch(updateAppConfigs({ languages: ['vi', 'en-US'] }));
    ReduxStore.dispatch(
      updateBiometrySupported(Platform.OS === 'android' || Platform.OS === 'ios')
    );

    const hydrateSettings = async () => {
      try {
        const [savedLang, biometryEnabled, initialUrl] = await Promise.all([
          sessionStorageService.loadLanguage().catch(() => null),
          sessionStorageService.isBiometryEnabled().catch(() => false),
          Linking.getInitialURL().catch(() => null),
        ]);
        if (!active) return;
        if (savedLang === 'vi' || savedLang === 'en-US') {
          await i18n.changeLanguage(savedLang).catch(() => undefined);
        }
        ReduxStore.dispatch(updateBiometryEnabled(Boolean(biometryEnabled)));
        if (initialUrl) {
          await authRepository.handleDeepLinkUrl(initialUrl).catch(() => undefined);
        }
      } finally {
        if (active) {
          ReduxStore.dispatch(appStateFinish());
        }
      }
    };

    const urlSub = Linking.addEventListener('url', ({ url }) => {
      void authRepository.handleDeepLinkUrl(url).catch(() => undefined);
    });

    void hydrateSettings();
    return () => {
      active = false;
      urlSub.remove();
    };
  }, []);
}
