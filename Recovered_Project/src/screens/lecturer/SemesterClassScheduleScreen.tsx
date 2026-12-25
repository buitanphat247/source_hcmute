import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface RegisteredTeachingCourse {
  ScheduleStudyUnitID?: string;
  CurriculumID?: string;
  CurriculumName?: string;
  Credits?: number;
  ListOfClassStudentID?: string;
  Schedules?: string;
  RoomID?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2238 (SemesterClassScheduleScreen)
 */
export function SemesterClassScheduleScreen(): React.ReactElement {
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [items, setItems] = useState<RegisteredTeachingCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (yt?: YearTermResponse) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const list = await lecturerService.getYearStudyAndTerm();
        const arr = Array.isArray(list) ? (list as YearTermResponse[]) : [];
        setYearTerms(arr);
        target = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const res = await lecturerService.fetchLecturerRegisteredTeachingCourse({
          YearStudy: target.YearStudy,
          TermId: target.TermID,
        });
        setItems(Array.isArray(res) ? (res as RegisteredTeachingCourse[]) : []);
      } else {
        setItems([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch giảng dạy học kỳ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenScaffold title="Lịch giảng dạy học kỳ" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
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
                  void load(yt);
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

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="Không có lớp học phần được phân công trong học kỳ."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {items.map((item, idx) => (
          <View key={item.ScheduleStudyUnitID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName ?? 'Học phần giảng dạy'}</Text>
            <ListKeyValue label="Mã LHP" value={item.ScheduleStudyUnitID ?? item.CurriculumID ?? '—'} />
            <ListKeyValue label="Lớp SV" value={item.ListOfClassStudentID ?? '—'} />
            <ListKeyValue label="Lịch / Phòng" value={item.Schedules ?? item.RoomID ?? '—'} />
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

