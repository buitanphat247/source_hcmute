import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface ExtensionRecord {
  YearStudy: string;
  TermId: string;
  DotGiaHan: string;
  NgayDangKy?: string;
  TenTinhTrang?: string;
  FilePath?: string;
}

interface ExtensionPeriod {
  YearStudy?: string;
  TermId?: string;
  BeginDate?: string;
  EndDate?: string;
  HanCuoi?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2323, 2324, 2326, 2327, 2328 (TuitionFeeExtensionScreen)
 */
export function TuitionFeeExtensionScreen(): React.ReactElement {
  const [items, setItems] = useState<ExtensionRecord[]>([]);
  const [period, setPeriod] = useState<ExtensionPeriod | null>(null);
  const [reason, setReason] = useState('');
  const [fileName, setFileName] = useState('don_gia_han.pdf');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, periodRes] = await Promise.all([
        studentService.fetchTuitionFeeExtension(),
        studentService.fetchTuitionFeeExtensionPeriod().catch(() => null),
      ]);
      setItems(Array.isArray(listRes) ? (listRes as ExtensionRecord[]) : []);
      setPeriod((periodRes ?? null) as ExtensionPeriod | null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách gia hạn học phí');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập lý do xin gia hạn học phí.');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('FormFile', {
        uri: `file:///${fileName}`,
        name: fileName,
        type: 'application/pdf',
      } as unknown as Blob);
      formData.append('LyDo', reason.trim());
      await studentService.registTuitionFeeExtension(formData);
      setReason('');
      Alert.alert('Thành công', 'Đã gửi yêu cầu gia hạn học phí.');
      await load();
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Không thể đăng ký gia hạn học phí.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item: ExtensionRecord) => {
    Alert.alert('Xác nhận', 'Bạn có muốn xóa đơn gia hạn học phí này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          void studentService
            .deleteTuitionFeeExtension({
              YearStudy: item.YearStudy,
              TermId: item.TermId,
              DotGiaHan: item.DotGiaHan,
            })
            .then(() => load())
            .catch(() => Alert.alert('Lỗi', 'Không thể xóa đơn gia hạn học phí.'));
        },
      },
    ]);
  };

  const handlePrint = async (item: ExtensionRecord) => {
    try {
      await studentService.printTuitionExtensionDocument(item.YearStudy, item.TermId);
      Alert.alert('Thành công', 'Đã tải biểu mẫu in đơn gia hạn học phí.');
    } catch {
      Alert.alert('Lỗi', 'Không thể in đơn gia hạn học phí.');
    }
  };

  return (
    <ScreenScaffold title="Gia hạn học phí">
      {period ? (
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            Đợt gia hạn {period.YearStudy ?? ''} - {period.TermId ?? ''}
          </Text>
          <Text style={styles.meta}>
            Thời gian: {period.BeginDate ?? '—'} - {period.EndDate ?? '—'} | Hạn cuối: {period.HanCuoi ?? '—'}
          </Text>
          <TextInput
            style={styles.input}
            value={reason}
            onChangeText={setReason}
            placeholder="Nhập lý do xin gia hạn..."
            placeholderTextColor={Colors.neutral.textSecondary}
            multiline
          />
          <TextInput
            style={styles.input}
            value={fileName}
            onChangeText={setFileName}
            placeholder="Tên tệp PDF minh chứng"
            placeholderTextColor={Colors.neutral.textSecondary}
          />
          <Pressable
            style={[styles.primaryBtn, submitting && styles.disabledBtn]}
            disabled={submitting}
            onPress={() => void handleSubmit()}
          >
            <Text style={styles.primaryBtnText}>{submitting ? 'Đang gửi...' : 'Đăng ký gia hạn'}</Text>
          </Pressable>
        </View>
      ) : null}

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="Chưa có đơn gia hạn học phí đã đăng ký."
        onRetry={load}
      >
        {items.map((item, idx) => (
          <View key={`${item.YearStudy}-${item.TermId}-${item.DotGiaHan}-${idx}`} style={styles.card}>
            <Text style={styles.sectionTitle}>Đợt {item.DotGiaHan} ({item.YearStudy} - {item.TermId})</Text>
            <ListKeyValue label="Ngày đăng ký" value={item.NgayDangKy ?? '—'} />
            <ListKeyValue label="Tình trạng" value={item.TenTinhTrang ?? '—'} />
            <View style={styles.btnRow}>
              <Pressable style={styles.smallBtn} onPress={() => void handlePrint(item)}>
                <Text style={styles.smallBtnText}>In đơn</Text>
              </Pressable>
              <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
                <Text style={styles.deleteBtnText}>Xóa</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 8,
  },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900 },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
  input: {
    backgroundColor: Colors.neutral.background,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.regular,
    color: Colors.neutral.textPrimary,
  },
  primaryBtn: { backgroundColor: Colors.primary.p900, borderRadius: 8, padding: 12, alignItems: 'center' },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  smallBtn: { backgroundColor: Colors.primary.p50, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  smallBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
  deleteBtn: { backgroundColor: Colors.secondary.s50, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  deleteBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.secondary.s900 },
});

