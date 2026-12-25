import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold, SearchBar } from '../../components';
import { courseRegistrationService } from '../../services';
import type { CourseRegistrationUnitItem } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

interface CourseClassRouteParams {
  studyProgramId?: string;
  registrationTypeId?: string;
  turnId?: string;
  isTransfer?: boolean;
  selectedCourse?: {
    StudyUnitID?: string;
    CurriculumID?: string;
    CurriculumName?: string;
  };
}

interface DetailedUnitItem extends CourseRegistrationUnitItem {
  TypeName?: string;
  ListOfClassStudentID?: string;
  Schedules?: string;
  ProfessorName?: string;
  MaxStudentNumber?: number;
  CurrentStudentNumber?: number;
  NumberOfStudentsRegistered?: number;
  MaxStudent?: number;
  IsConflict?: boolean;
  ParentID?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2175, 2183, 2184, 2186 (CourseClassRegistrationScreen)
 */
export function CourseClassRegistrationScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const params = (route.params ?? {}) as CourseClassRouteParams;

  const studyProgramId = params.studyProgramId ?? '';
  const registrationTypeId = params.registrationTypeId ?? '';
  const courseId = params.selectedCourse?.StudyUnitID ?? params.selectedCourse?.CurriculumID ?? '';
  const turnId = params.turnId ?? '';
  const isTransfer = Boolean(params.isTransfer);

  const [classes, setClasses] = useState<DetailedUnitItem[]>([]);
  const [searchValue, setSearchValue] = useState('');
  const [selectedLectureClass, setSelectedLectureClass] = useState<DetailedUnitItem | null>(null);
  const [selectedClass, setSelectedClass] = useState<DetailedUnitItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadClasses = useCallback(async () => {
    if (!studyProgramId || !courseId) {
      setClasses([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await courseRegistrationService.fetchCourseClasses({
        ReqParam1: studyProgramId,
        ReqParam2: registrationTypeId,
        ReqParam3: courseId,
      });
      setClasses(Array.isArray(res) ? (res as DetailedUnitItem[]) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách lớp học phần');
    } finally {
      setLoading(false);
    }
  }, [courseId, registrationTypeId, studyProgramId]);

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(searchValue.trim().toLowerCase());
    if (!q) return classes;
    return classes.filter((c) => {
      const hay = AppUtils.removeDiacritics(
        `${c.ScheduleStudyUnitAlias ?? ''} ${c.ProfessorName ?? ''} ${c.Schedules ?? ''} ${c.ListOfClassStudentID ?? ''}`.toLowerCase()
      );
      return hay.includes(q);
    });
  }, [classes, searchValue]);

  const handleRegister = async () => {
    if (!selectedClass) {
      Alert.alert('Thông báo', 'Vui lòng chọn lớp học phần để đăng ký.');
      return;
    }
    const payload: DetailedUnitItem[] =
      selectedLectureClass && selectedLectureClass.ScheduleStudyUnitID !== selectedClass.ScheduleStudyUnitID
        ? [selectedLectureClass, selectedClass]
        : [selectedClass];

    setSubmitting(true);
    try {
      if (isTransfer) {
        await courseRegistrationService.validateRegistrationChange(turnId, studyProgramId, payload);
      } else {
        await courseRegistrationService.validateRegistration(studyProgramId, payload);
      }

      const submitFn = isTransfer
        ? courseRegistrationService.registerChangeCourseClass
        : courseRegistrationService.registerCourseClass;
      await submitFn(turnId, studyProgramId, payload);
      Alert.alert('Thành công', `Đăng ký thành công ${params.selectedCourse?.CurriculumName ?? 'học phần'}.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Đăng ký thất bại', err instanceof Error ? err.message : 'Không thể đăng ký lớp học phần.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold
      title="Chọn lớp học phần"
      subtitle={`${params.selectedCourse?.CurriculumName ?? 'Học phần'} (${params.selectedCourse?.CurriculumID ?? courseId})`}
    >
      <SearchBar value={searchValue} onChangeText={setSearchValue} placeholder="Tìm mã lớp, giảng viên, lịch học..." />

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Chưa có lớp học phần mở đăng ký."
        onRetry={loadClasses}
      >
        {filtered.map((item, idx) => {
          const isTheory = (item.TypeName ?? '').toLowerCase().includes('lý thuyết');
          const isSelected =
            selectedClass?.ScheduleStudyUnitID === item.ScheduleStudyUnitID ||
            selectedLectureClass?.ScheduleStudyUnitID === item.ScheduleStudyUnitID;
          const registered = item.NumberOfStudentsRegistered ?? item.CurrentStudentNumber ?? 0;
          const max = item.MaxStudentNumber ?? item.MaxStudent ?? 0;

          return (
            <Pressable
              key={item.ScheduleStudyUnitID ?? String(idx)}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => {
                if (isTheory) {
                  setSelectedLectureClass(item);
                  if (!selectedClass) setSelectedClass(item);
                } else {
                  setSelectedClass(item);
                }
              }}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.alias}>{item.ScheduleStudyUnitAlias ?? item.ScheduleStudyUnitID}</Text>
                <Text style={styles.typeTag}>{item.TypeName ?? 'Lớp học phần'}</Text>
              </View>
              <Text style={styles.meta}>Giảng viên: {item.ProfessorName ?? 'Đang cập nhật'}</Text>
              <Text style={styles.meta}>Lịch học: {item.Schedules ?? '—'}</Text>
              <Text style={styles.meta}>
                Lớp SV: {item.ListOfClassStudentID ?? '—'} • Sĩ số: {registered}/{max}
              </Text>
              {item.IsConflict ? <Text style={styles.conflict}>Trùng lịch học</Text> : null}
            </Pressable>
          );
        })}

        <Pressable
          style={[styles.submitBtn, (!selectedClass || submitting) && styles.submitDisabled]}
          disabled={!selectedClass || submitting}
          onPress={() => void handleRegister()}
        >
          <Text style={styles.submitText}>
            {submitting ? 'Đang xử lý...' : isTransfer ? 'Xác nhận chuyển nhóm' : 'Đăng ký lớp đã chọn'}
          </Text>
        </Pressable>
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
  cardSelected: { borderColor: Colors.primary.p900, backgroundColor: Colors.primary.p50 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alias: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900 },
  typeTag: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.textSecondary },
  meta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary },
  conflict: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.secondary.s800 },
  submitBtn: { backgroundColor: Colors.primary.p900, borderRadius: 10, padding: 14, alignItems: 'center' },
  submitDisabled: { opacity: 0.55 },
  submitText: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.neutral.white },
});

