import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { BaseButton, EmptyState, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { LecturerStackParamList, TeachingCourseItem } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2483 (LecturerGetClassAttendanceScreen)
 * Verified payload: POST /api/professor/TongHopGioGiangDay { YearStudy, TermId }
 */
export function LecturerGetClassAttendanceScreen(): React.ReactElement {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<LecturerStackParamList>>();
  const [courses, setCourses] = useState<TeachingCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCourses = useCallback(() => {
    setLoading(true);
    setError('');
    lecturerService
      .fetchTeachingCourse({ YearStudy: '2025-2026', TermId: 'HK1' })
      .then((res) => setCourses(Array.isArray(res) ? res : []))
      .catch((err) => {
        setCourses([]);
        setError(err instanceof Error ? err.message : 'Không thể tải danh sách lớp giảng dạy.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  return (
    <ScreenScaffold title={t('attendance')} subtitle="2025-2026 / HK1">
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <BaseButton title="Thử lại" variant="secondary" onPress={loadCourses} />
        </View>
      ) : courses.length === 0 ? (
        <EmptyState message="Chưa có lớp giảng dạy." />
      ) : (
        courses.map((course) => (
          <Pressable
            key={course.ScheduleStudyUnitID}
            style={styles.card}
            onPress={() =>
              navigation.navigate('LecturerTakeQRAttendanceScreen', {
                classId: course.ScheduleStudyUnitID,
              })
            }
          >
            <Text style={styles.courseName}>{course.CurriculumName}</Text>
            <Text style={styles.meta}>
              Mã LHP: {course.ScheduleStudyUnitID} • Phòng {course.room}
            </Text>
            <Text style={styles.meta}>Sĩ số: {course.studentCount} sinh viên</Text>
          </Pressable>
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
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary.p900,
  },
  courseName: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.neutral.textPrimary },
  meta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary, marginTop: 4 },
  errorBox: { backgroundColor: Colors.secondary.s50, borderRadius: 10, padding: 14, gap: 10 },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.secondary.s800 },
});
