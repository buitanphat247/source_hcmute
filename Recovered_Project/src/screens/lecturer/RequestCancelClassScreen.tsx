import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface AssignedClassItem {
  ScheduleStudyUnitID: string;
  CurriculumName?: string;
}

interface ClassSessionItem {
  WeekScheduleID: string;
  NgayGiang?: string;
  Periods?: string;
  RoomID?: string;
}

interface CancelReasonItem {
  ReasonID?: string;
  ReasonName?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2311, 1660 & 1669 (RequestCancelClassScreen)
 * Verified payload: POST api/professor/LuuBuoiBaoNghi { weekscheduleId, note }
 */
export function RequestCancelClassScreen(): React.ReactElement {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { yearStudy = '', termId = '' } = (route.params ?? {}) as {
    yearStudy?: string;
    termId?: string;
  };

  const [classes, setClasses] = useState<AssignedClassItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [sessions, setSessions] = useState<ClassSessionItem[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [reasons, setReasons] = useState<CancelReasonItem[]>([]);
  const [selectedReasonId, setSelectedReasonId] = useState('');
  const [noteText, setNoteText] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAssignedClasses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let ys = yearStudy;
      let tid = termId;
      if (!ys || !tid) {
        const ytRes = await lecturerService.getYearStudyAndTerm();
        const first = Array.isArray(ytRes) ? ytRes[0] : undefined;
        ys = first?.YearStudy ?? '';
        tid = first?.TermID ?? '';
      }
      const [clsRes, reasonRes] = await Promise.all([
        lecturerService.fetchAssignedCourseClass({ YearStudy: ys, TermID: tid }),
        lecturerService.fetchListReasonCancelClass().catch(() => []),
      ]);
      const clsArr = Array.isArray(clsRes) ? (clsRes as AssignedClassItem[]) : [];
      setClasses(clsArr);
      setReasons(Array.isArray(reasonRes) ? (reasonRes as CancelReasonItem[]) : []);
      if (clsArr[0]) {
        setSelectedClassId(clsArr[0].ScheduleStudyUnitID);
        const sessRes = await lecturerService
          .fetchClassSessionByAssignedCourseClass({ Id: clsArr[0].ScheduleStudyUnitID })
          .catch(() => []);
        const sArr = Array.isArray(sessRes) ? (sessRes as ClassSessionItem[]) : [];
        setSessions(sArr);
        if (sArr[0]) setSelectedSessionId(sArr[0].WeekScheduleID);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách lớp phân công');
    } finally {
      setLoading(false);
    }
  }, [termId, yearStudy]);

  useEffect(() => {
    void loadAssignedClasses();
  }, [loadAssignedClasses]);

  const handleSelectClass = async (unitId: string) => {
    setSelectedClassId(unitId);
    try {
      const res = await lecturerService.fetchClassSessionByAssignedCourseClass({ Id: unitId });
      const sArr = Array.isArray(res) ? (res as ClassSessionItem[]) : [];
      setSessions(sArr);
      setSelectedSessionId(sArr[0]?.WeekScheduleID ?? '');
    } catch {
      setSessions([]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedSessionId) {
      Alert.alert('Thông báo', 'Vui lòng chọn buổi học.');
      return;
    }
    const finalNote = AppUtils.CUSTOMER === 'UEL' ? selectedReasonId || noteText.trim() : noteText.trim();
    if (!finalNote) {
      Alert.alert('Thông báo', 'Vui lòng nhập hoặc chọn lý do báo nghỉ.');
      return;
    }
    setSubmitting(true);
    try {
      await lecturerService.submitCancelClassRegistration({
        weekscheduleId: String(selectedSessionId),
        note: finalNote,
      });
      Alert.alert('Thành công', 'Đăng ký báo nghỉ thành công.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Đăng ký báo nghỉ thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title="Đăng ký báo nghỉ">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={classes.length === 0}
        emptyMessage="Không có lớp học phần được phân công."
        onRetry={loadAssignedClasses}
      >
        <View style={styles.card}>
          <Text style={styles.label}>Chọn lớp học phần</Text>
          <View style={styles.chipWrap}>
            {classes.map((c) => (
              <Pressable
                key={c.ScheduleStudyUnitID}
                style={[styles.chip, selectedClassId === c.ScheduleStudyUnitID && styles.chipActive]}
                onPress={() => void handleSelectClass(c.ScheduleStudyUnitID)}
              >
                <Text style={[styles.chipText, selectedClassId === c.ScheduleStudyUnitID && styles.chipTextActive]}>
                  {c.CurriculumName ?? c.ScheduleStudyUnitID}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Chọn buổi học</Text>
          <View style={styles.chipWrap}>
            {sessions.map((s) => (
              <Pressable
                key={s.WeekScheduleID}
                style={[styles.chip, selectedSessionId === s.WeekScheduleID && styles.chipActive]}
                onPress={() => setSelectedSessionId(s.WeekScheduleID)}
              >
                <Text style={[styles.chipText, selectedSessionId === s.WeekScheduleID && styles.chipTextActive]}>
                  {s.NgayGiang ?? s.WeekScheduleID} ({s.RoomID ?? '—'})
                </Text>
              </Pressable>
            ))}
          </View>

          {reasons.length > 0 ? (
            <>
              <Text style={styles.label}>Lý do (danh mục)</Text>
              <View style={styles.chipWrap}>
                {reasons.map((r, idx) => {
                  const rid = r.ReasonID ?? String(idx);
                  return (
                    <Pressable
                      key={rid}
                      style={[styles.chip, selectedReasonId === rid && styles.chipActive]}
                      onPress={() => {
                        setSelectedReasonId(rid);
                        if (r.ReasonName && !noteText) setNoteText(r.ReasonName);
                      }}
                    >
                      <Text style={[styles.chipText, selectedReasonId === rid && styles.chipTextActive]}>
                        {r.ReasonName ?? rid}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}

          <Text style={styles.label}>Ghi chú / Lý do chi tiết</Text>
          <TextInput
            style={styles.input}
            value={noteText}
            onChangeText={setNoteText}
            placeholder="Nhập lý do báo nghỉ..."
          />

          <Pressable
            style={[styles.btn, submitting && styles.disabled]}
            disabled={submitting}
            onPress={() => void handleSubmit()}
          >
            <Text style={styles.btnText}>{submitting ? 'Đang gửi...' : 'Gửi đăng ký báo nghỉ'}</Text>
          </Pressable>
        </View>
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 8,
  },
  label: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900, marginTop: 4 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    backgroundColor: Colors.neutral.background,
  },
  chipActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  chipText: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textPrimary },
  chipTextActive: { color: Colors.neutral.white },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.regular,
    color: Colors.neutral.textPrimary,
  },
  btn: { backgroundColor: Colors.primary.p900, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  disabled: { opacity: 0.6 },
  btnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
});
