import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface TranscriptType {
  ConfirmingOrderID: string;
  ConfirmingOrderName: string;
}

interface TranscriptCampus {
  Id: string;
  CampusName: string;
}

interface TranscriptReason {
  MaLyDo: string;
  TenLyDo: string;
}

interface RegisteredTranscript {
  ID: string;
  ConfirmingOrderName?: string;
  SoLuong?: number;
  TenLyDo?: string;
  TenTinhTrang?: string;
  NgayDangKy?: string;
  Status?: boolean;
}

/**
 * Reconstructed 1:1 from Metro Modules 2384 & 2387 (AcademicTranscriptScreen & AcademicTranscriptBottomSheet)
 */
export function AcademicTranscriptScreen(): React.ReactElement {
  const [registered, setRegistered] = useState<RegisteredTranscript[]>([]);
  const [types, setTypes] = useState<TranscriptType[]>([]);
  const [campuses, setCampuses] = useState<TranscriptCampus[]>([]);
  const [reasons, setReasons] = useState<TranscriptReason[]>([]);

  const [selectedType, setSelectedType] = useState<TranscriptType | null>(null);
  const [selectedCampus, setSelectedCampus] = useState<TranscriptCampus | null>(null);
  const [selectedReason, setSelectedReason] = useState<TranscriptReason | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [sheetVisible, setSheetVisible] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [regRes, typeRes, campusRes, reasonRes] = await Promise.all([
        studentService.fetchAcademicTranscriptRegisted(),
        studentService.fetchAcademicTranscriptType().catch(() => []),
        studentService.fetchAcademicTranscriptCampus().catch(() => []),
        studentService.fetchAcademicTranscriptReasons().catch(() => []),
      ]);
      setRegistered(Array.isArray(regRes) ? (regRes as RegisteredTranscript[]) : []);
      const tList = Array.isArray(typeRes) ? (typeRes as TranscriptType[]) : [];
      const cList = Array.isArray(campusRes) ? (campusRes as TranscriptCampus[]) : [];
      const rList = Array.isArray(reasonRes) ? (reasonRes as TranscriptReason[]) : [];
      setTypes(tList);
      setCampuses(cList);
      setReasons(rList);
      if (tList[0] && !selectedType) setSelectedType(tList[0]);
      if (cList[0] && !selectedCampus) setSelectedCampus(cList[0]);
      if (rList[0] && !selectedReason) setSelectedReason(rList[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách bảng điểm');
    } finally {
      setLoading(false);
    }
  }, [selectedCampus, selectedReason, selectedType]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async () => {
    if (!selectedType || !selectedReason || !selectedCampus) {
      Alert.alert('Thông báo', 'Vui lòng chọn đầy đủ loại bảng điểm, lý do và cơ sở nhận.');
      return;
    }
    setSubmitting(true);
    try {
      await studentService.registAcademicTranscript({
        ConfirmingOrderID: selectedType.ConfirmingOrderID,
        SoLuong: Number.parseInt(quantity, 10) || 1,
        MaLyDo: selectedReason.MaLyDo,
        CampusID: selectedCampus.Id,
      });
      setSheetVisible(false);
      Alert.alert('Thành công', 'Đăng ký xin bảng điểm thành công.');
      await load();
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Đăng ký bảng điểm thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item: RegisteredTranscript) => {
    Alert.alert('Thông báo', 'Bạn có chắc muốn xóa đơn xin bảng điểm này không?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          void studentService
            .removeAcademicTranscript(item.ID)
            .then(() => load())
            .catch(() => Alert.alert('Lỗi', 'Không thể xóa yêu cầu bảng điểm.'));
        },
      },
    ]);
  };

  return (
    <ScreenScaffold title="Đăng ký bảng điểm">
      <Pressable style={styles.primaryBtn} onPress={() => setSheetVisible(true)}>
        <Text style={styles.primaryBtnText}>Đăng ký cấp bảng điểm</Text>
      </Pressable>

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={registered.length === 0}
        emptyMessage="Chưa có yêu cầu cấp bảng điểm."
        onRetry={load}
      >
        {registered.map((item) => (
          <View key={item.ID} style={styles.card}>
            <Text style={styles.title}>{item.ConfirmingOrderName ?? 'Bảng điểm'}</Text>
            <ListKeyValue label="Số lượng" value={String(item.SoLuong ?? 1)} />
            <ListKeyValue label="Lý do" value={item.TenLyDo ?? '—'} />
            <ListKeyValue label="Ngày đăng ký" value={item.NgayDangKy ?? '—'} />
            <ListKeyValue label="Tình trạng" value={item.TenTinhTrang ?? '—'} />
            <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteBtnText}>Xóa đơn</Text>
            </Pressable>
          </View>
        ))}
      </AsyncStateView>

      <Modal visible={sheetVisible} transparent animationType="slide" onRequestClose={() => setSheetVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Đăng ký bảng điểm</Text>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.label}>Loại bảng điểm</Text>
              <View style={styles.chipWrap}>
                {types.map((t) => (
                  <Pressable
                    key={t.ConfirmingOrderID}
                    style={[styles.chip, selectedType?.ConfirmingOrderID === t.ConfirmingOrderID && styles.chipActive]}
                    onPress={() => setSelectedType(t)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedType?.ConfirmingOrderID === t.ConfirmingOrderID && styles.chipTextActive,
                      ]}
                    >
                      {t.ConfirmingOrderName}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Cơ sở nhận</Text>
              <View style={styles.chipWrap}>
                {campuses.map((c) => (
                  <Pressable
                    key={c.Id}
                    style={[styles.chip, selectedCampus?.Id === c.Id && styles.chipActive]}
                    onPress={() => setSelectedCampus(c)}
                  >
                    <Text style={[styles.chipText, selectedCampus?.Id === c.Id && styles.chipTextActive]}>
                      {c.CampusName}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Lý do</Text>
              <View style={styles.chipWrap}>
                {reasons.map((r) => (
                  <Pressable
                    key={r.MaLyDo}
                    style={[styles.chip, selectedReason?.MaLyDo === r.MaLyDo && styles.chipActive]}
                    onPress={() => setSelectedReason(r)}
                  >
                    <Text style={[styles.chipText, selectedReason?.MaLyDo === r.MaLyDo && styles.chipTextActive]}>
                      {r.TenLyDo}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Số lượng</Text>
              <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} keyboardType="numeric" />
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setSheetVisible(false)}>
                <Text style={styles.cancelText}>Đóng</Text>
              </Pressable>
              <Pressable
                style={[styles.submitBtn, submitting && styles.disabledBtn]}
                disabled={submitting}
                onPress={() => void handleSubmit()}
              >
                <Text style={styles.primaryBtnText}>{submitting ? 'Đang gửi...' : 'Đăng ký'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  primaryBtn: { backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900 },
  deleteBtn: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: Colors.secondary.s50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.secondary.s900 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.neutral.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '85%',
    gap: 10,
  },
  modalTitle: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.primary.p900 },
  modalScroll: { maxHeight: 380 },
  label: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary, marginTop: 8, marginBottom: 4 },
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
  modalActions: { flexDirection: 'row', gap: 8 },
  cancelBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
  },
  cancelText: { fontFamily: Fonts.semiBold, color: Colors.neutral.textPrimary },
  submitBtn: { flex: 1, backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  disabledBtn: { opacity: 0.6 },
});
