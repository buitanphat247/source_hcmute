import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BaseButton, EmptyState, ScreenScaffold, SearchBar } from '../../components';
import { studentService } from '../../services';
import type { ExamScheduleItem } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2219 (ExamScheduleScreen) -> studentService.fetchStudentExamSchedules
 */
export function ExamScheduleScreen(): React.ReactElement {
  const { t } = useTranslation();
  const [data, setData] = useState<ExamScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');

  const loadData = useCallback(() => {
    setLoading(true);
    setError('');
    studentService
      .fetchStudentExamSchedules('2025-2026', 'HK1')
      .then((res) => setData(Array.isArray(res) ? res : []))
      .catch((err) => {
        setData([]);
        setError(err instanceof Error ? err.message : 'Không thể tải lịch thi.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredData = useMemo(
    () =>
      data.filter((item) =>
        AppUtils.isQueryAppearsInCurrentData(
          searchText,
          `${item.CurriculumName} ${item.CurriculumID} ${item.PhongThi}`
        )
      ),
    [data, searchText]
  );

  return (
    <ScreenScaffold title={t('examSchedule')} subtitle="2025-2026 / HK1">
      <SearchBar
        value={searchText}
        placeholder="Tìm môn thi, mã môn, phòng thi..."
        onChangeText={setSearchText}
      />
      <Pressable style={styles.refreshBtn} onPress={loadData}>
        <Text style={styles.refreshText}>Làm mới lịch thi</Text>
      </Pressable>
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <BaseButton title="Thử lại" variant="secondary" onPress={loadData} />
        </View>
      ) : filteredData.length === 0 ? (
        <EmptyState message="Không có lịch thi phù hợp." />
      ) : (
        filteredData.map((item) => (
          <View key={`${item.CurriculumID}-${item.LanThi}`} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName}</Text>
            <Text style={styles.meta}>
              Mã HP: {item.CurriculumID} • {item.LanThi}
            </Text>
            <Text style={styles.detail}>
              Ngày: {item.NgayThi} • Giờ: {item.GioThi}
            </Text>
            <Text style={styles.detail}>
              Phòng: {item.PhongThi} ({item.DiaDiem})
            </Text>
          </View>
        ))
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  refreshBtn: { alignSelf: 'flex-end', paddingVertical: 4, paddingHorizontal: 8 },
  refreshText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary.p900,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.neutral.textPrimary },
  meta: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.primary.p800, marginTop: 4 },
  detail: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary, marginTop: 2 },
  errorBox: { backgroundColor: Colors.secondary.s50, borderRadius: 10, padding: 14, gap: 10 },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.secondary.s800 },
});
