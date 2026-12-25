import { useEffect } from 'react';
import { authRepository } from '../repositories';
import { subscribeForegroundMessage } from '../services';
import { useAppSelector } from '../store';

/**
 * Reconstructed from Metro Module 491 / 492 (useOnForegroundMessage)
 */
export function useOnForegroundMessage(): void {
  const { isAuthenticated, accessToken } = useAppSelector((s) => s.userState);

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      void authRepository.registerDeviceForSession(accessToken);
    }
    const unsubscribe = subscribeForegroundMessage(() => {
      // Handled when foreground message arrives in live mode
    });
    return unsubscribe;
  }, [accessToken, isAuthenticated]);
}
