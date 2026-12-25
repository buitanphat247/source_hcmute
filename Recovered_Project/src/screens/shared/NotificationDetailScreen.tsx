import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { lecturerService, studentService } from '../../services';
import { useAppSelector } from '../../store';
import type { NotificationItem, SharedStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2130 (NotificationDetailScreen)
 */
export function NotificationDetailScreen(): React.ReactElement {
  const route = useRoute<RouteProp<SharedStackParamList, 'NotificationDetailScreen'>>();
  const role = useAppSelector((s) => s.userState.role);
  const { notificationId, title: initialTitle, body: initialBody } = route.params;

  const [detail, setDetail] = useState<NotificationItem | null>(
    initialTitle || initialBody
      ? {
          id: notificationId,
          SenderID: '',
          MessageSubject: initialTitle ?? 'Chi tiết thông báo',
          Content: initialBody ?? '',
          SenderName: '',
          CreationDate: '',
          IsRead: true,
        }
      : null
  );
  const [loading, setLoading] = useState(!initialBody);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!notificationId) return;
    setLoading(true);
    setError(null);
    try {
      const res =
        role === 'GV'
          ? await lecturerService.fetchProfessorNotificationDetail(notificationId)
          : await studentService.fetchStudentNotificationDetail(notificationId);
      if (res && typeof res === 'object') {
        setDetail(res as NotificationItem);
      }
    } catch (err) {
      if (!initialBody) {
        setError(err instanceof Error ? err.message : 'Không thể tải chi tiết thông báo.');
      }
    } finally {
      setLoading(false);
    }
  }, [initialBody, notificationId, role]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  return (
    <ScreenScaffold title="Chi tiết thông báo">
      <AsyncStateView
        loading={loading && !detail}
        error={error}
        isEmpty={!detail}
        emptyMessage="Không có nội dung thông báo."
        onRetry={loadDetail}
      >
        {detail ? (
          <View style={styles.card}>
            <Text style={styles.title}>{detail.MessageSubject || 'Chi tiết thông báo'}</Text>
            {detail.SenderName ? (
              <Text style={styles.meta}>
                {detail.SenderName} • {detail.CreationDate}
              </Text>
            ) : null}
            <Text style={styles.body}>{detail.Content || 'Không có nội dung chi tiết.'}</Text>
          </View>
        ) : null}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.neutral.textPrimary,
    marginBottom: 4,
  },
  meta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.primary.p800,
    marginBottom: 8,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.neutral.textSecondary,
  },
});
