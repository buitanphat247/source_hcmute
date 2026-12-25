import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ListKeyValue, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2401 (StudentTakeQRAttendanceScreen)
 * Uses exact AttendanceCheckinRequest DTO:
 * { qrValue, deviceId, deviceName, latitude, longitude, locationAddress }
 */
export function StudentTakeQRAttendanceScreen(): React.ReactElement {
  const [qrValue, setQrValue] = useState('');
  const [latitude, setLatitude] = useState('10.8507');
  const [longitude, setLongitude] = useState('106.7719');
  const [deviceId] = useState(`${Platform.OS}-device`);
  const [deviceName] = useState(`${Platform.OS.toUpperCase()} Client`);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const handleCheckin = async () => {
    const trimmedQr = qrValue.trim();
    if (!trimmedQr) {
      Alert.alert('Thông báo', 'Vui lòng quét hoặc nhập mã QR điểm danh.');
      return;
    }

    setSubmitting(true);
    setLastResult(null);
    try {
      const res = await studentService.attendanceCheckinAsync({
        qrValue: trimmedQr,
        deviceId,
        deviceName,
        latitude: Number.parseFloat(latitude) || 0,
        longitude: Number.parseFloat(longitude) || 0,
        locationAddress: '',
      });
      const msg =
        (res as { message?: string; Message?: string })?.message ??
        (res as { Message?: string })?.Message ??
        'Điểm danh thành công';
      setLastResult(msg);
      Alert.alert('Điểm danh', msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Điểm danh thất bại. Vui lòng thử lại.';
      setLastResult(msg);
      Alert.alert('Lỗi', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title="Quét QR điểm danh" subtitle="POST /api/Attendance/AttendanceCheckinAsync">
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Mã QR điểm danh lớp học phần</Text>
        <TextInput
          style={styles.input}
          value={qrValue}
          onChangeText={setQrValue}
          placeholder="Nhập hoặc dán chuỗi QR từ giảng viên..."
          placeholderTextColor={Colors.neutral.textSecondary}
        />
        <View style={styles.coordRow}>
          <TextInput
            style={[styles.input, styles.coordInput]}
            value={latitude}
            onChangeText={setLatitude}
            keyboardType="numeric"
            placeholder="Vĩ độ"
          />
          <TextInput
            style={[styles.input, styles.coordInput]}
            value={longitude}
            onChangeText={setLongitude}
            keyboardType="numeric"
            placeholder="Kinh độ"
          />
        </View>
        <ListKeyValue label="Device ID" value={deviceId} />
        <ListKeyValue label="Device Name" value={deviceName} />
        <Pressable
          style={[styles.primaryBtn, submitting && styles.disabledBtn]}
          disabled={submitting}
          onPress={() => void handleCheckin()}
        >
          <Text style={styles.primaryBtnText}>{submitting ? 'Đang gửi điểm danh...' : 'Gửi điểm danh'}</Text>
        </Pressable>
      </View>

      {lastResult ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultText}>Phản hồi hệ thống: {lastResult}</Text>
        </View>
      ) : null}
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
    gap: 10,
  },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900 },
  input: {
    backgroundColor: Colors.neutral.background,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.regular,
    color: Colors.neutral.textPrimary,
  },
  coordRow: { flexDirection: 'row', gap: 8 },
  coordInput: { flex: 1 },
  primaryBtn: { backgroundColor: Colors.primary.p900, borderRadius: 8, padding: 12, alignItems: 'center' },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.neutral.white },
  resultCard: {
    backgroundColor: Colors.primary.p50,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.primary.p200,
  },
  resultText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
});

