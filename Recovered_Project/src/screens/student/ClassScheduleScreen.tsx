import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BaseButton, EmptyState, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import type { CourseScheduleItem, WeekResponse } from '../../types';
import { AppUtils, Colors, Fonts, hasTenantCapability } from '../../utils';

/**
 * Reconstructed from Metro Module 2251 (ClassScheduleScreen) -> studentService.fetchStudentSchedule
 */
export function ClassScheduleScreen(): React.ReactElement {
  const { t } = useTranslation();
  const [adminMode, setAdminMode] = useState(false);
  const [adminYears, setAdminYears] = useState<string[]>([]);
  const [selectedAdminYear, setSelectedAdminYear] = useState('');
  const [adminWeeks, setAdminWeeks] = useState<WeekResponse[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<string | undefined>(undefined);
  const [items, setItems] = useState<CourseScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const useAlternateEndpoint = hasTenantCapability(AppUtils.CUSTOMER, 'schedule.groupByShift');

  const loadSchedule = useCallback(
    async (tuan?: string, useAdmin = adminMode) => {
      setLoading(true);
      setError('');
      try {
        if (useAdmin && adminYears.length === 0) {
          const yearsRes = await studentService.getAdminYears().catch(() => []);
          const yrs = Array.isArray(yearsRes)
            ? yearsRes.map((y) => (typeof y === 'string' ? y : String((y as { Year?: string }).Year ?? y)))
            : [];
          setAdminYears(yrs);
          const firstYr = yrs[0] ?? '2025-2026';
          setSelectedAdminYear(firstYr);
          const wksRes = await studentService.getAdminWeeks(firstYr).catch(() => []);
          const wks = Array.isArray(wksRes) ? (wksRes as WeekResponse[]) : [];
          setAdminWeeks(wks);
        }

        const res = useAlternateEndpoint
          ? await studentService.fetchDrawingStudentSchedules('2025-2026', 'HK1', tuan)
          : await studentService.fetchStudentSchedule('2025-2026', 'HK1', tuan);
        setItems(Array.isArray(res) ? res : []);
      } catch (err) {
        setItems([]);
        setError(err instanceof Error ? err.message : 'Không thể tải thời khóa biểu.');
      } finally {
        setLoading(false);
      }
    },
    [adminMode, adminYears.length, useAlternateEndpoint]
  );

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  return (
    <ScreenScaffold title={t('schedule')} subtitle="2025-2026 / HK1">
      <View style={styles.modeRow}>
        <Pressable
          style={[styles.modeBtn, !adminMode && styles.modeBtnActive]}
          onPress={() => {
            setAdminMode(false);
            setSelectedWeek(undefined);
            void loadSchedule(undefined, false);
          }}
        >
          <Text style={[styles.modeText, !adminMode && styles.modeTextActive]}>Tuần học kỳ</Text>
        </Pressable>
        <Pressable
          style={[styles.modeBtn, adminMode && styles.modeBtnActive]}
          onPress={() => {
            setAdminMode(true);
            void loadSchedule(selectedWeek, true);
          }}
        >
          <Text style={[styles.modeText, adminMode && styles.modeTextActive]}>
            Tuần hành chính {selectedAdminYear ? `(${selectedAdminYear})` : ''}
          </Text>
        </Pressable>
      </View>

      {adminMode && adminWeeks.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {adminWeeks.slice(0, 12).map((w) => {
            const wk = String(w.Week);
            const active = selectedWeek === wk;
            return (
              <Pressable
                key={wk}
                style={[styles.chip, active && styles.modeBtnActive]}
                onPress={() => {
                  setSelectedWeek(wk);
                  void loadSchedule(wk, true);
                }}
              >
                <Text style={[styles.modeText, active && styles.modeTextActive]}>Tuần {wk}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <BaseButton title="Thử lại" variant="secondary" onPress={() => void loadSchedule(selectedWeek)} />
        </View>
      ) : items.length === 0 ? (
        <EmptyState message="Không có lịch học." />
      ) : (
        items.map((item) => (
          <View key={item.courseCode} style={styles.card}>
            <Text style={styles.dayBadge}>
              {item.DayOfWeek} • {item.PeriodID} ({item.beginTime})
            </Text>
            <Text style={styles.course}>{item.courseName}</Text>
            <Text style={styles.meta}>
              {item.courseCode} • Phòng {item.room} ({item.buildingName}, {item.campusName})
            </Text>
            <Text style={styles.meta}>Giảng viên: {item.lecturer}</Text>
          </View>
        ))
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  modeText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.textPrimary },
  modeTextActive: { color: Colors.neutral.white },
  chipRow: { gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  dayBadge: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.primary.p900,
    marginBottom: 4,
  },
  course: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.neutral.textPrimary,
  },
  meta: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.neutral.textSecondary,
    marginTop: 4,
  },
  errorBox: {
    backgroundColor: Colors.secondary.s50,
    borderRadius: 10,
    padding: 14,
    gap: 10,
  },
  errorText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.secondary.s800,
  },
});
