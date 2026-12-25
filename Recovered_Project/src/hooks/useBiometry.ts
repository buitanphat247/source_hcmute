import { useSelector } from 'react-redux';
import type { RootState } from '../store';

/**
 * Reconstructed from Metro Module 2052 (useBiometry, useBiometryText)
 */
export function useBiometryText(): string {
  const isSupported = useSelector((s: RootState) => s.appConfig.isBiometrySupported);
  return isSupported ? 'Xác thực sinh trắc học' : 'Sinh trắc học chưa khả dụng';
}

export function useBiometry() {
  const isBiometrySupported = useSelector((s: RootState) => s.appConfig.isBiometrySupported);
  const isBiometryEnabled = useSelector((s: RootState) => s.appConfig.isBiometryEnabled);
  const biometryText = useBiometryText();
  return { isBiometrySupported, isBiometryEnabled, biometryText };
}

