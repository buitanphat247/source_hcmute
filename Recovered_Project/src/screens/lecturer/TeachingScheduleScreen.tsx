import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { CourseScheduleItem, WeekResponse, YearTermResponse } from '../../types';
import { AppUtils, Colors, Fonts, hasTenantCapability } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2247 (TeachingScheduleScreen)
 */
export function TeachingScheduleScreen(): React.ReactElement {
  const [adminMode, setAdminMode] = useState(false);
  const [adminYear, setAdminYear] = useState('');
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [weeks, setWeeks] = useState<WeekResponse[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<WeekResponse | null>(null);
  const [items, setItems] = useState<CourseScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const groupByShift = hasTenantCapability(AppUtils.CUSTOMER, 'schedule.groupByShift');

  const loadSchedule = useCallback(async (yt?: YearTermResponse, week?: WeekResponse, useAdmin = adminMode) => {
    setLoading(true);
    setError(null);
    try {
      let targetYT = yt;
      if (!targetYT) {
        const ytList = await lecturerService.getYearStudyAndTerm();
        const arr = Array.isArray(ytList) ? (ytList as YearTermResponse[]) : [];
        setYearTerms(arr);
        targetYT = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (targetYT) setSelectedYT(targetYT);
      }

      if (!targetYT) {
        setItems([]);
        setLoading(false);
        return;
      }

      let targetWeek = week;
      if (!targetWeek) {
        if (useAdmin) {
          const years = await lecturerService.getAdminYears().catch(() => []);
          const firstYr =
            Array.isArray(years) && years[0]
              ? typeof years[0] === 'string'
                ? years[0]
                : String((years[0] as { Year?: string }).Year ?? years[0])
              : targetYT.YearStudy;
          setAdminYear(firstYr);
          const wkAdmin = await lecturerService.getAdminWeeks(firstYr).catch(() => []);
          const wkArr = Array.isArray(wkAdmin) ? (wkAdmin as WeekResponse[]) : [];
          setWeeks(wkArr);
          targetWeek = wkArr[0];
        } else {
          const wkList = await lecturerService.getWeeks({
            YearStudy: targetYT.YearStudy,
            TermId: targetYT.TermID,
          });
          const wkArr = Array.isArray(wkList) ? (wkList as WeekResponse[]) : [];
          setWeeks(wkArr);
          targetWeek = wkArr[0];
        }
        if (targetWeek) setSelectedWeek(targetWeek);
      }

      const schedRes = await lecturerService.fetchInstructorTeachingSchedule({
        YearStudy: targetYT.YearStudy,
        TermId: targetYT.TermID,
        Week: targetWeek?.Week,
      });
      setItems(Array.isArray(schedRes) ? (schedRes as CourseScheduleItem[]) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch giảng dạy');
    } finally {
      setLoading(false);
    }
  }, [adminMode]);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  return (
    <ScreenScaffold
      title="Lịch giảng dạy theo tuần"
      subtitle={
        selectedYT
          ? `${selectedYT.YearStudy} • ${selectedYT.TermID}${selectedWeek ? ` • Tuần ${selectedWeek.Week}` : ''}`
          : undefined
      }
    >
      <View style={styles.chipRow}>
        <Pressable
          style={[styles.chip, !adminMode && styles.chipActive]}
          onPress={() => {
            setAdminMode(false);
            setSelectedWeek(null);
            void loadSchedule(selectedYT ?? undefined, undefined, false);
          }}
        >
          <Text style={[styles.chipText, !adminMode && styles.chipTextActive]}>Tuần học kỳ</Text>
        </Pressable>
        <Pressable
          style={[styles.chip, adminMode && styles.chipActive]}
          onPress={() => {
            setAdminMode(true);
            setSelectedWeek(null);
            void loadSchedule(selectedYT ?? undefined, undefined, true);
          }}
        >
          <Text style={[styles.chipText, adminMode && styles.chipTextActive]}>
            Tuần hành chính {adminYear ? `(${adminYear})` : ''}
          </Text>
        </Pressable>
      </View>
      {yearTerms.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {yearTerms.map((yt) => {
            const active = selectedYT?.YearStudy === yt.YearStudy && selectedYT?.TermID === yt.TermID;
            return (
              <Pressable
                key={`${yt.YearStudy}-${yt.TermID}`}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setSelectedYT(yt);
                  setSelectedWeek(null);
                  void loadSchedule(yt);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {yt.YearStudy} ({yt.TermID})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {weeks.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {weeks.slice(0, 12).map((w) => {
            const active = selectedWeek?.Week === w.Week;
            return (
              <Pressable
                key={String(w.Week)}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setSelectedWeek(w);
                  void loadSchedule(selectedYT ?? undefined, w);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>Tuần {w.Week}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="Không có tiết giảng dạy trong tuần đã chọn."
        onRetry={() => loadSchedule(selectedYT ?? undefined, selectedWeek ?? undefined)}
      >
        {items.map((item, idx) => (
          <View key={item.ScheduleStudyUnitID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName}</Text>
            <ListKeyValue label={groupByShift ? 'Ca / Thứ' : 'Thứ'} value={item.DayOfWeek ?? '—'} />
            <ListKeyValue label="Tiết học" value={item.Periods ?? '—'} />
            <ListKeyValue label="Phòng học" value={item.RoomID ?? '—'} />
            <ListKeyValue label="Ngày" value={item.BeginDate ?? '—'} />
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  chipRow: { gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  chipActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  chipText: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.neutral.textPrimary },
  chipTextActive: { color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
});

