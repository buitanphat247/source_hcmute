import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { BaseButton, EmptyState, ScreenScaffold } from '../../components';
import { studentService, updateNotificationReadStatus } from '../../services';
import type { NotificationItem, SharedStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2128 (NotificationScreen)
 */
export function NotificationScreen(): React.ReactElement {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<SharedStackParamList>>();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(() => {
    setLoading(true);
    setError('');
    studentService
      .fetchStudentNotification()
      .then((res) => setItems(Array.isArray(res) ? res : []))
      .catch((err) => {
        setItems([]);
        setError(err instanceof Error ? err.message : 'Không thể tải thông báo.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleOpen = (item: NotificationItem) => {
    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, IsRead: true } : n)));
    updateNotificationReadStatus(item.id).catch(() => undefined);
    navigation.navigate('NotificationDetailScreen', {
      notificationId: item.id,
      title: item.MessageSubject,
      body: item.Content,
    });
  };

  return (
    <ScreenScaffold title={t('notifications')}>
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <BaseButton title="Thử lại" variant="secondary" onPress={loadNotifications} />
        </View>
      ) : items.length === 0 ? (
        <EmptyState message="Không có thông báo." />
      ) : (
        items.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.card, !item.IsRead && styles.unreadCard]}
            onPress={() => handleOpen(item)}
          >
            <View style={styles.row}>
              <Text style={styles.sender}>{item.SenderName}</Text>
              <Text style={styles.date}>{item.CreationDate}</Text>
            </View>
            <Text style={styles.title}>{item.MessageSubject}</Text>
            <Text style={styles.body} numberOfLines={2}>
              {item.Content}
            </Text>
          </Pressable>
        ))
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.neutral.white, borderRadius: 10, padding: 14, borderWidth: 1, borderColor: Colors.neutral.border },
  unreadCard: { borderLeftWidth: 4, borderLeftColor: Colors.primary.p900, backgroundColor: Colors.primary.p50 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sender: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p800 },
  date: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.neutral.textPrimary },
  body: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary, marginTop: 4 },
  errorBox: { backgroundColor: Colors.secondary.s50, borderRadius: 10, padding: 14, gap: 10 },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.secondary.s800 },
});
