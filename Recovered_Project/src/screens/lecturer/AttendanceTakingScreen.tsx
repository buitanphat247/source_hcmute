import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { AttendanceStudentItem } from '../../types';
import { Colors, Fonts } from '../../utils';

interface TeachingDateItem {
  WeekScheduleID: string;
  NgayGiang?: string;
  BeginDate?: string;
  Periods?: string;
}

const STATUS_CYCLE = ['P', 'A', 'E', 'L'] as const;
const STATUS_LABELS: Record<string, string> = {
  P: 'Có mặt',
  A: 'Không phép',
  E: 'Có phép',
  L: 'Đi trễ',
};

/**
 * Reconstructed 1:1 from Metro Module 2289 (AttendanceTakingScreen)
 */
export function AttendanceTakingScreen(): React.ReactElement {
  const route = useRoute<any>();
  const { scheduleStudyUnitId = '', curriculumName = 'Điểm danh lớp học phần' } = (route.params ?? {}) as {
    scheduleStudyUnitId?: string;
    curriculumName?: string;
  };

  const [dates, setDates] = useState<TeachingDateItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<TeachingDateItem | null>(null);
  const [students, setStudents] = useState<AttendanceStudentItem[]>([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDatesAndStudents = useCallback(
    async (dateItem?: TeachingDateItem) => {
      if (!scheduleStudyUnitId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        let target = dateItem;
        if (!target) {
          const dateRes = await lecturerService.fetchTeachingDateByClass({ Id: scheduleStudyUnitId });
          const dArr = Array.isArray(dateRes) ? (dateRes as TeachingDateItem[]) : [];
          setDates(dArr);
          target = dArr[0];
          if (target) setSelectedDate(target);
        }
        if (target) {
          const stuRes = await lecturerService.fetchStudentAttendanceByTeachingDateByClass({
            WeekScheduleID: target.WeekScheduleID,
          });
          setStudents(Array.isArray(stuRes) ? stuRes : []);
        } else {
          setStudents([]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không thể tải danh sách sinh viên điểm danh');
      } finally {
        setLoading(false);
      }
    },
    [scheduleStudyUnitId]
  );

  useEffect(() => {
    void loadDatesAndStudents();
  }, [loadDatesAndStudents]);

  const toggleStatus = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        const sid = s.StudentID ?? s.studentId ?? '';
        if (sid !== studentId) return s;
        const cur = s.Status ?? s.status ?? 'P';
        const idx = STATUS_CYCLE.indexOf(cur as (typeof STATUS_CYCLE)[number]);
        const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
        return { ...s, Status: nextStatus, status: nextStatus };
      })
    );
  };

  const handleSave = async () => {
    if (!selectedDate) return;
    setSubmitting(true);
    try {
      await lecturerService.submitStudentAttendanceByClassDate({
        lst: students.map((s) => ({
          StudentID: s.StudentID ?? s.studentId ?? '',
          Status: s.Status ?? s.status ?? 'P',
          Note: s.Note ?? '',
          SoTietTre: s.SoTietTre,
        })),
        comment: comment.trim(),
        ngaygiang: selectedDate.NgayGiang ?? selectedDate.BeginDate ?? '',
      });
      Alert.alert('Thành công', 'Đã lưu kết quả điểm danh buổi học.');
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Không thể lưu điểm danh.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title="Điểm danh sinh viên" subtitle={curriculumName}>
      {dates.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {dates.map((d) => {
            const active = selectedDate?.WeekScheduleID === d.WeekScheduleID;
            return (
              <Pressable
                key={d.WeekScheduleID}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setSelectedDate(d);
                  void loadDatesAndStudents(d);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {d.NgayGiang ?? d.BeginDate ?? d.WeekScheduleID}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={students.length === 0}
        emptyMessage="Chưa có danh sách sinh viên cho buổi học này."
        onRetry={() => loadDatesAndStudents(selectedDate ?? undefined)}
      >
        {students.map((st, idx) => {
          const sid = st.StudentID ?? st.studentId ?? String(idx);
          const sname = st.FullName ?? st.fullName ?? sid;
          const stStatus = st.Status ?? st.status ?? 'P';
          return (
            <Pressable key={sid} style={styles.card} onPress={() => toggleStatus(sid)}>
              <View>
                <Text style={styles.name}>{sname}</Text>
                <Text style={styles.meta}>MSSV: {sid}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{STATUS_LABELS[stStatus] ?? stStatus}</Text>
              </View>
            </Pressable>
          );
        })}

        <TextInput
          style={styles.input}
          value={comment}
          onChangeText={setComment}
          placeholder="Nhận xét buổi học..."
          placeholderTextColor={Colors.neutral.textSecondary}
        />

        <Pressable
          style={[styles.btn, submitting && styles.disabled]}
          disabled={submitting}
          onPress={() => void handleSave()}
        >
          <Text style={styles.btnText}>{submitting ? 'Đang lưu...' : 'Lưu điểm danh'}</Text>
        </Pressable>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  name: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.textPrimary },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
  badge: {
    backgroundColor: Colors.primary.p50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
  input: {
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.regular,
  },
  btn: { backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  btnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
});
