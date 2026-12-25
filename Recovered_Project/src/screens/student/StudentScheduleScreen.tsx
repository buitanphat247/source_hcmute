import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService, studentService } from '../../services';
import type { CourseScheduleItem } from '../../types';
import { Colors, Fonts } from '../../utils';

interface StudentScheduleParams {
  classStudent?: {
    studentID: string;
    studentName?: string;
    year: string;
    termID: string;
  };
}

/**
 * Reconstructed 1:1 from Metro Module 2266 (StudentScheduleScreen for Advising / Student)
 */
export function StudentScheduleScreen(): React.ReactElement {
  const route = useRoute<any>();
  const { classStudent } = (route.params ?? {}) as StudentScheduleParams;

  const [schedules, setSchedules] = useState<CourseScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (classStudent?.studentID) {
        const res = await lecturerService.fetchStudentScheduleByAdvisor({
          p1: classStudent.studentID,
          p2: classStudent.year,
          p3: classStudent.termID,
        });
        setSchedules(Array.isArray(res) ? (res as CourseScheduleItem[]) : []);
      } else {
        const yt = await studentService.getYearStudyAndTerm();
        const current = Array.isArray(yt) && yt.length > 0 ? yt[0] : { YearStudy: '', TermID: '' };
        const res = await studentService.fetchStudentSchedule(current.YearStudy, current.TermID);
        setSchedules(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thời khóa biểu sinh viên');
    } finally {
      setLoading(false);
    }
  }, [classStudent]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenScaffold
      title={classStudent?.studentName ? `TKB: ${classStudent.studentName}` : 'Thời khóa biểu sinh viên'}
      subtitle={classStudent ? `${classStudent.year} • ${classStudent.termID}` : undefined}
    >
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={schedules.length === 0}
        emptyMessage="Không có lịch học trong học kỳ này."
        onRetry={load}
      >
        {schedules.map((item, idx) => (
          <View key={item.ScheduleStudyUnitID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName}</Text>
            <ListKeyValue label="Thứ / Tiết" value={`${item.DayOfWeek ?? '—'} • ${item.Periods ?? '—'}`} />
            <ListKeyValue label="Phòng" value={item.RoomID ?? '—'} />
            <ListKeyValue label="Giảng viên" value={item.ProfessorName ?? '—'} />
            {item.BeginDate || item.EndDate ? (
              <ListKeyValue label="Thời gian" value={`${item.BeginDate ?? ''} - ${item.EndDate ?? ''}`} />
            ) : null}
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
});

