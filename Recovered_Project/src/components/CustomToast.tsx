import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../utils';

export type ToastType = 'success' | 'error' | 'info';

interface ToastPayload {
  type: ToastType;
  text1: string;
  text2?: string;
}

type ToastListener = (payload: ToastPayload | null) => void;
const listeners = new Set<ToastListener>();

export function showToast(payload: ToastPayload): void {
  listeners.forEach((fn) => fn(payload));
}

export function hideToast(): void {
  listeners.forEach((fn) => fn(null));
}

/**
 * Event-driven Toast banner replacing stub CustomToast in App.tsx (Module 491 & 1261).
 */
export function CustomToast(): React.ReactElement | null {
  const [toast, setToast] = useState<ToastPayload | null>(null);

  useEffect(() => {
    const handler: ToastListener = (payload) => {
      setToast(payload);
    };
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        toast.type === 'error' && styles.error,
        toast.type === 'success' && styles.success,
      ]}
    >
      <Text style={styles.title}>{toast.text1}</Text>
      {toast.text2 ? <Text style={styles.subtitle}>{toast.text2}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 28,
    left: 16,
    right: 16,
    backgroundColor: Colors.primary.p900,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    elevation: 4,
  },
  success: { backgroundColor: '#2E7D32' },
  error: { backgroundColor: Colors.secondary.s800 },
  title: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
  subtitle: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.white, marginTop: 2 },
});
