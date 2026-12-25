import { Dimensions } from 'react-native';

const BASE_WIDTH = 375;

/**
 * Reconstructed from Metro Module 1257 (sizeNormalize)
 */
export function sizeNormalize(size: number): number {
  const { width } = Dimensions.get('window');
  const scale = width / BASE_WIDTH;
  return Math.round(size * Math.min(Math.max(scale, 0.85), 1.3));
}

