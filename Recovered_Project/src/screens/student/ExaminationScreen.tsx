import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { EmptyState, ListKeyValue, ScreenScaffold } from '../../components';
import { healthcareService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface ExamHealthItem {
  id?: string;
  NgayKham?: string;
  KetLuan?: string;
  GhiChuDotKham?: string;
}

/**
 * Reconstructed from Metro Module 2286 (ExaminationScreen - Health Care)
 */
export function ExaminationScreen(): React.ReactElement {
  const [items, setItems] = useState<ExamHealthItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    healthcareService
      .fetchExamination()
      .then((res) => setItems(Array.isArray(res) ? (res as ExamHealthItem[]) : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenScaffold title="Lịch sử khám sức khỏe">
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : items.length === 0 ? (
        <EmptyState message="Chưa có dữ liệu khám sức khỏe." />
      ) : (
        items.map((item, idx) => (
          <View key={item.id ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.GhiChuDotKham ?? 'Đợt khám sức khỏe'}</Text>
            <ListKeyValue label="Ngày khám" value={item.NgayKham ?? '—'} />
            <ListKeyValue label="Kết luận" value={item.KetLuan ?? '—'} />
          </View>
        ))
      )}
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
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.neutral.textPrimary, marginBottom: 4 },
});
