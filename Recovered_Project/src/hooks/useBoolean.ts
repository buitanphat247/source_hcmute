import { useCallback, useState } from 'react';

/**
 * Reconstructed from Metro Module 2053 (useBoolean: on, off, toggle)
 */
export function useBoolean(initial = false) {
  const [value, setValue] = useState<boolean>(initial);
  const on = useCallback(() => setValue(true), []);
  const off = useCallback(() => setValue(false), []);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return { value, on, off, toggle, setValue };
}

