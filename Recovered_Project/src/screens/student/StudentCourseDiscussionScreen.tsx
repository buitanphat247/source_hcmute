import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface DiscussionCourseItem {
  ScheduleStudyUnitID: string;
  CurriculumName: string;
  ProfessorName?: string;
  ListOfWeekSchedules?: Array<{
    DayOfWeek?: string;
    Periods?: string;
    RoomID?: string;
    BeginDate?: string;
    EndDate?: string;
  }>;
}

/**
 * Reconstructed 1:1 from Metro Modules 2377, 2378, 2380 (StudentCourseDiscussionScreen & CourseTimetableBottomSheet)
 */
export function StudentCourseDiscussionScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [courses, setCourses] = useState<DiscussionCourseItem[]>([]);
  const [timetableCourse, setTimetableCourse] = useState<DiscussionCourseItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTermCourses = useCallback(async (yt?: YearTermResponse) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const list = await studentService.getYearStudyAndTerm();
        const arr = Array.isArray(list) ? list : [];
        setYearTerms(arr);
        target = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const res = await studentService.fetchCourseDiscussion(target.YearStudy, target.TermID);
        setCourses(Array.isArray(res) ? (res as DiscussionCourseItem[]) : []);
      } else {
        setCourses([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách lớp thảo luận');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTermCourses();
  }, [loadTermCourses]);

  return (
    <ScreenScaffold title="Thảo luận học phần" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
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
                  void loadTermCourses(yt);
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
        emptyMessage="Không có lớp học phần để thảo luận."
        onRetry={() => loadTermCourses(selectedYT ?? undefined)}
      >
        {courses.map((c) => (
          <View key={c.ScheduleStudyUnitID} style={styles.card}>
            <Text style={styles.title}>{c.CurriculumName}</Text>
            <Text style={styles.meta}>Mã LHP: {c.ScheduleStudyUnitID} • GV: {c.ProfessorName ?? '—'}</Text>
            <View style={styles.actions}>
              <Pressable
                style={styles.primaryBtn}
                onPress={() =>
                  navigation.navigate('CourseDiscussionScreen', {
                    scheduleStudyUnitId: c.ScheduleStudyUnitID,
                    curriculumName: c.CurriculumName,
                  })
                }
              >
                <Text style={styles.primaryBtnText}>Mở thảo luận</Text>
              </Pressable>
              <Pressable style={styles.outlineBtn} onPress={() => setTimetableCourse(c)}>
                <Text style={styles.outlineBtnText}>Xem TKB</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </AsyncStateView>

      <Modal visible={Boolean(timetableCourse)} transparent animationType="slide" onRequestClose={() => setTimetableCourse(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{timetableCourse?.CurriculumName ?? 'Thời khóa biểu lớp học phần'}</Text>
            {(timetableCourse?.ListOfWeekSchedules ?? []).length === 0 ? (
              <Text style={styles.meta}>Chưa có lịch chi tiết.</Text>
            ) : (
              (timetableCourse?.ListOfWeekSchedules ?? []).map((ws, idx) => (
                <View key={String(idx)} style={styles.scheduleRow}>
                  <Text style={styles.scheduleText}>
                    {ws.DayOfWeek ?? '—'} • Tiết {ws.Periods ?? '—'} • Phòng {ws.RoomID ?? '—'}
                  </Text>
                  <Text style={styles.meta}>
                    {ws.BeginDate ?? ''} - {ws.EndDate ?? ''}
                  </Text>
                </View>
              ))
            )}
            <Pressable style={styles.closeBtn} onPress={() => setTimetableCourse(null)}>
              <Text style={styles.primaryBtnText}>Đóng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  chipRow: { gap: 8, paddingVertical: 2 },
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
  title: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900 },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  primaryBtn: { backgroundColor: Colors.primary.p900, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.white },
  outlineBtn: {
    backgroundColor: Colors.primary.p50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  outlineBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.neutral.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    gap: 10,
  },
  modalTitle: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.neutral.textPrimary },
  scheduleRow: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.neutral.border },
  scheduleText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary },
  closeBtn: { backgroundColor: Colors.primary.p900, borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 6 },
});

