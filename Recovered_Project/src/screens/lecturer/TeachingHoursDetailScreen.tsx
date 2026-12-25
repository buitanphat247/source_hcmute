import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface TeachingHourDetailItem {
  NgayGiang?: string;
  Thu?: string;
  Tiet?: string;
  SoTiet?: number;
  Phong?: string;
  NoiDung?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2249 (TeachingHoursDetailScreen)
 */
export function TeachingHoursDetailScreen(): React.ReactElement {
  const route = useRoute<any>();
  const { courseId = '', curriculumName = 'Chi tiết giờ giảng' } = (route.params ?? {}) as {
    courseId?: string;
    curriculumName?: string;
  };

  const [items, setItems] = useState<TeachingHourDetailItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!courseId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await lecturerService.fetchLecturerTeachingScheduleByCourse({ Id: courseId });
      setItems(Array.isArray(res) ? (res as TeachingHourDetailItem[]) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải chi tiết giờ giảng');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenScaffold title="Chi tiết giờ giảng dạy" subtitle={curriculumName}>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="Không có buổi giảng chi tiết cho học phần này."
        onRetry={load}
      >
        {items.map((item, idx) => (
          <View key={String(idx)} style={styles.card}>
            <Text style={styles.title}>Buổi {idx + 1} • {item.NgayGiang ?? '—'}</Text>
            <ListKeyValue label="Thứ / Tiết" value={`${item.Thu ?? '—'} • ${item.Tiet ?? '—'}`} />
            <ListKeyValue label="Số tiết" value={String(item.SoTiet ?? 0)} />
            <ListKeyValue label="Phòng học" value={item.Phong ?? '—'} />
            {item.NoiDung ? <Text style={styles.note}>{item.NoiDung}</Text> : null}
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900, marginBottom: 4 },
  note: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
});

