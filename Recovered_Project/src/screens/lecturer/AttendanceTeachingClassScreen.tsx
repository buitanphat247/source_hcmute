import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface TeachingClassRow {
  ScheduleStudyUnitID: string;
  CurriculumName?: string;
  ListOfClassStudentID?: string;
  TotalStudents?: number;
}

/**
 * Reconstructed 1:1 from Metro Module 2300 (AttendanceTeachingClassScreen)
 */
export function AttendanceTeachingClassScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [courses, setCourses] = useState<TeachingClassRow[]>([]);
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
        const res = await lecturerService.fetchTeachingClass({
          YearStudy: target.YearStudy,
          TermID: target.TermID,
        });
        setCourses(Array.isArray(res) ? (res as TeachingClassRow[]) : []);
      } else {
        setCourses([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách lớp điểm danh');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenScaffold title="Lớp giảng dạy (Điểm danh)" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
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
        isEmpty={courses.length === 0}
        emptyMessage="Không có lớp giảng dạy trong học kỳ này."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {courses.map((c) => (
          <View key={c.ScheduleStudyUnitID} style={styles.card}>
            <Text style={styles.title}>{c.CurriculumName ?? c.ScheduleStudyUnitID}</Text>
            <ListKeyValue label="Mã LHP" value={c.ScheduleStudyUnitID} />
            {c.ListOfClassStudentID ? <ListKeyValue label="Lớp SV" value={c.ListOfClassStudentID} /> : null}
            <View style={styles.actions}>
              <Pressable
                style={styles.primaryBtn}
                onPress={() =>
                  navigation.navigate('AttendanceTakingScreen', {
                    scheduleStudyUnitId: c.ScheduleStudyUnitID,
                    curriculumName: c.CurriculumName,
                  })
                }
              >
                <Text style={styles.primaryBtnText}>Điểm danh buổi học</Text>
              </Pressable>
              <Pressable
                style={styles.outlineBtn}
                onPress={() =>
                  navigation.navigate('LecturerTakeQRAttendanceScreen', {
                    classId: c.ScheduleStudyUnitID,
                  })
                }
              >
                <Text style={styles.outlineBtnText}>Tạo QR</Text>
              </Pressable>
            </View>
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
    gap: 6,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  primaryBtn: { flex: 1, backgroundColor: Colors.primary.p900, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.white },
  outlineBtn: { backgroundColor: Colors.primary.p50, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  outlineBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
});
