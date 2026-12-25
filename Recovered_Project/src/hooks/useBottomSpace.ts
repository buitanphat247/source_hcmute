import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Reconstructed from Metro Module 2054 (useBottomSpace)
 */
export function useBottomSpace(fallback = 16): number {
  const insets = useSafeAreaInsets();
  return insets.bottom > 0 ? insets.bottom : fallback;
}

