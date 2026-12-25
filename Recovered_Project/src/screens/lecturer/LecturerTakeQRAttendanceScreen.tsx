import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { ListKeyValue, ScreenScaffold } from '../../components';
import { ENV } from '../../config';
import { useCountdown } from '../../hooks';
import { attendanceSignalRClient, lecturerService } from '../../services';
import { useAppSelector } from '../../store';
import type { AttendanceCampusResponse, AttendanceStudentItem, LecturerStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2449 (LecturerTakeQRAttendanceScreen)
 * Connects real SignalR /hubs/attendance + REST QR Generator & Attendance sync endpoints.
 */
export function LecturerTakeQRAttendanceScreen(): React.ReactElement {
  const route = useRoute<RouteProp<LecturerStackParamList, 'LecturerTakeQRAttendanceScreen'>>();
  const token = useAppSelector((s) => s.userState.accessToken);
  const classId = route.params?.classId ?? '251MOBI3301_01';

  const [campuses, setCampuses] = useState<AttendanceCampusResponse[]>([]);
  const [selectedCampus, setSelectedCampus] = useState<AttendanceCampusResponse | null>(null);
  const [dateStr, setDateStr] = useState('2026-12-25');
  const [durationMinutes, setDurationMinutes] = useState('5');
  const [qrToken, setQrToken] = useState('');
  const [countdownDuration, setCountdownDuration] = useState(0);
  const { formatted: countdownFormatted } = useCountdown(countdownDuration);
  const [hubStatus, setHubStatus] = useState<'disconnected' | 'connected' | 'reconnecting'>('disconnected');
  const [checkedStudents, setCheckedStudents] = useState<AttendanceStudentItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadCampusesAndCache = useCallback(async () => {
    try {
      const [campusList, synced, cached] = await Promise.all([
        lecturerService.getAttendanceCampus().catch(() => []),
        lecturerService.fetchSyncAttendanceList({ weekScheduleID: classId }).catch(() => []),
        lecturerService
          .fetchCacheAttendance({
            scheduleStudyUnitID: classId,
            weekScheduleID: classId,
            yearStudy: '2025-2026',
            termId: 'HK1',
          })
          .catch(() => []),
      ]);
      const cArr = Array.isArray(campusList) ? campusList : [];
      setCampuses(cArr);
      if (cArr[0]) setSelectedCampus(cArr[0]);
      const syncedArr = Array.isArray(synced) ? synced : [];
      const cachedArr = Array.isArray(cached) ? (cached as AttendanceStudentItem[]) : [];
      setCheckedStudents(syncedArr.length > 0 ? syncedArr : cachedArr);
    } catch {
      // Non-blocking initial load
    }
  }, [classId]);

  useEffect(() => {
    void loadCampusesAndCache();
    return () => {
      void attendanceSignalRClient.disconnect();
    };
  }, [loadCampusesAndCache]);

  const handleGenerateQr = async () => {
    setLoading(true);
    try {
      const res = (await lecturerService.generateAttendanceQRCode({
        lHPID: classId,
        ngayGiang: dateStr,
        time: durationMinutes,
        campusId: selectedCampus?.CampusID,
      })) as { qrCode?: string; token?: string; Data?: string } | string;
      const generated =
        typeof res === 'string'
          ? res
          : res?.qrCode ?? res?.token ?? res?.Data ?? JSON.stringify(res);
      setQrToken(generated);
      setCountdownDuration((Number.parseInt(durationMinutes, 10) || 5) * 60);

      await attendanceSignalRClient.connect(classId, token, {
        onStudentCheckedIn: (payload) => {
          const sid = payload.StudentID ?? payload.studentId ?? '';
          const sname =
            payload.FullName ??
            payload.studentName ??
            `${payload.LastMiddleName ?? ''} ${payload.FirstName ?? ''}`.trim();
          if (!sid) return;
          setCheckedStudents((prev) => {
            if (prev.some((x) => (x.StudentID ?? x.studentId) === sid)) return prev;
            return [
              {
                studentId: sid,
                fullName: sname || sid,
                status: 'P',
                StudentID: sid,
                FullName: sname || sid,
                Status: 'P',
                Note: payload.Note,
              },
              ...prev,
            ];
          });
        },
        onReconnecting: () => setHubStatus('reconnecting'),
        onReconnected: () => setHubStatus('connected'),
        onClosed: () => setHubStatus('disconnected'),
      })
        .then(() => setHubStatus('connected'))
        .catch(() => setHubStatus('disconnected'));
    } catch (err) {
      Alert.alert('Lỗi', err instanceof Error ? err.message : 'Không thể tạo mã QR điểm danh.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSynced = async () => {
    try {
      await lecturerService.submitStudentAttendanceByClassDate({
        lst: checkedStudents.map((s) => ({
          StudentID: s.StudentID ?? s.studentId ?? '',
          Status: s.Status ?? s.status ?? 'P',
          Note: s.Note ?? '',
        })),
        comment: `QR_${classId}`,
        ngaygiang: dateStr,
      });
      Alert.alert('Thành công', `Đã lưu kết quả điểm danh (${checkedStudents.length} sinh viên).`);
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Không thể lưu điểm danh.');
    }
  };

  return (
    <ScreenScaffold title="Điểm danh QR (Giảng viên)" subtitle={`Lớp: ${classId} • SignalR: ${hubStatus}`}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Cấu hình phiên điểm danh QR</Text>
        <ListKeyValue label="Attendance Hub" value={`${ENV.ATTENDANCE_API_ENDPOINT}/hubs/attendance`} />
        {campuses.length > 0 ? (
          <View style={styles.chipWrap}>
            {campuses.map((c) => (
              <Pressable
                key={c.CampusID}
                style={[styles.chip, selectedCampus?.CampusID === c.CampusID && styles.chipActive]}
                onPress={() => setSelectedCampus(c)}
              >
                <Text style={[styles.chipText, selectedCampus?.CampusID === c.CampusID && styles.chipTextActive]}>
                  {c.CampusName}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.inputRow}>
          <TextInput style={[styles.input, styles.flex2]} value={dateStr} onChangeText={setDateStr} placeholder="YYYY-MM-DD" />
          <TextInput
            style={[styles.input, styles.flex1]}
            value={durationMinutes}
            onChangeText={setDurationMinutes}
            keyboardType="numeric"
            placeholder="Phút"
          />
        </View>

        <Pressable style={styles.primaryBtn} disabled={loading} onPress={() => void handleGenerateQr()}>
          <Text style={styles.primaryBtnText}>{loading ? 'Đang tạo QR...' : 'Tạo mã QR & Mở SignalR'}</Text>
        </Pressable>

        {qrToken ? (
          <View style={styles.qrPreview}>
            <Text style={styles.countdown}>Còn lại: {countdownFormatted}</Text>
            <Text style={styles.qrString} numberOfLines={3}>
              {qrToken}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Sinh viên đã điểm danh ({checkedStudents.length})</Text>
        {checkedStudents.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có sinh viên check-in.</Text>
        ) : (
          checkedStudents.map((st, idx) => {
            const sid = st.StudentID ?? st.studentId ?? String(idx);
            const sname = st.FullName ?? st.fullName ?? sid;
            const stStatus = st.Status ?? st.status ?? 'P';
            return <ListKeyValue key={sid} label={sname} value={`${sid} • ${stStatus}`} />;
          })
        )}
        <Pressable style={styles.outlineBtn} onPress={() => void handleSubmitSynced()}>
          <Text style={styles.outlineBtnText}>Đồng bộ danh sách điểm danh</Text>
        </Pressable>
      </View>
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
    gap: 8,
  },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900 },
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
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.regular,
    color: Colors.neutral.textPrimary,
  },
  flex1: { flex: 1 },
  flex2: { flex: 2 },
  primaryBtn: { backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
  qrPreview: {
    backgroundColor: Colors.primary.p50,
    borderWidth: 1,
    borderColor: Colors.primary.p200,
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  countdown: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900 },
  qrString: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textPrimary },
  emptyText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary },
  outlineBtn: { backgroundColor: Colors.primary.p50, padding: 10, borderRadius: 8, alignItems: 'center' },
  outlineBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
});
