import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../utils';
import { EmptyState } from './EmptyState';

interface AsyncStateViewProps {
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
  emptyMessage: string;
  onRetry?: () => void;
  children: React.ReactNode;
}

/**
 * Unified 4-state view (loading, error + retry, empty, populated content).
 */
export function AsyncStateView({
  loading,
  error,
  isEmpty,
  emptyMessage,
  onRetry,
  children,
}: AsyncStateViewProps): React.ReactElement {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary.p900} />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorBox}>
        <Text style={styles.errorTitle}>Không thể kết nối máy chủ</Text>
        <Text style={styles.errorText}>{error}</Text>
        {onRetry ? (
          <Pressable style={styles.retryBtn} onPress={onRetry}>
            <Text style={styles.retryText}>Thử lại</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (isEmpty) {
    return <EmptyState message={emptyMessage} />;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: { paddingVertical: 32, alignItems: 'center', gap: 10 },
  loadingText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary },
  errorBox: {
    backgroundColor: Colors.secondary.s50,
    borderWidth: 1,
    borderColor: Colors.secondary.s200,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  errorTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.secondary.s900 },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textPrimary, textAlign: 'center' },
  retryBtn: {
    marginTop: 4,
    backgroundColor: Colors.primary.p900,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.white },
});

