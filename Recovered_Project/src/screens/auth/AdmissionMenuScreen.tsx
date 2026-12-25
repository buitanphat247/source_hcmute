import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, EmptyState, ScreenScaffold, SearchBar } from '../../components';
import { admissionService } from '../../services';
import type { NotificationItem } from '../../types';
import { Colors, Fonts } from '../../utils';

const ADMISSION_FEATURES = [
  { id: 'a1', title: 'Cổng tuyển sinh', route: 'AdmissionScreen' },
  { id: 'a2', title: 'Đăng nhập hồ sơ', route: 'AdmissionLoginScreen' },
];

/**
 * Reconstructed from Metro Module 2127 & 2050 (AdmissionMenuScreen)
 */
export function AdmissionMenuScreen(): React.ReactElement {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const [notices, setNotices] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await admissionService.getAdmissionRefreshToken().catch(() => null);
      const res = await admissionService.fetchAdmissionNotification();
      setNotices(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thông báo tuyển sinh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotices();
  }, [loadNotices]);

  const handleOpenNotice = async (item: NotificationItem) => {
    try {
      const detail = await admissionService.fetchAdmissionNotificationDetail(item.id);
      Alert.alert(detail?.MessageSubject ?? item.MessageSubject, detail?.Content ?? item.Content);
    } catch {
      Alert.alert(item.MessageSubject, item.Content);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ADMISSION_FEATURES.filter((f) => f.title.toLowerCase().includes(q)) : ADMISSION_FEATURES;
  }, [query]);

  return (
    <ScreenScaffold title="Danh mục tuyển sinh">
      <SearchBar value={query} placeholder="Tìm chức năng tuyển sinh..." onChangeText={setQuery} />
      {filtered.length === 0 ? (
        <EmptyState message="Không có chức năng phù hợp." />
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => (
            <Pressable
              key={item.id}
              style={styles.card}
              onPress={() => (navigation.navigate as (r: string) => void)(item.route)}
            >
              <Text style={styles.title}>{item.title}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Thông báo tuyển sinh ({notices.length})</Text>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={notices.length === 0}
        emptyMessage="Chưa có thông báo tuyển sinh."
        onRetry={loadNotices}
      >
        {notices.map((n) => (
          <Pressable key={n.id} style={styles.card} onPress={() => void handleOpenNotice(n)}>
            <Text style={styles.title}>{n.MessageSubject}</Text>
            <Text style={styles.meta} numberOfLines={2}>
              {n.Content}
            </Text>
          </Pressable>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900, marginTop: 8 },
  card: { backgroundColor: Colors.neutral.white, borderRadius: 10, padding: 16, borderWidth: 1, borderColor: Colors.neutral.border, gap: 4 },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900 },
  meta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary },
});

