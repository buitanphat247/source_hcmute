import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { useAppSelector } from '../../store';
import type { ConfirmingOrderSubmitRequest } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

interface ConfirmingOrderType {
  ConfirmingOrderID: string;
  ConfirmingOrderName: string;
}

interface RegisteredLetter {
  ID?: string;
  AutoID?: string;
  ConfirmingOrderName?: string;
  SoLuong?: number;
  Number?: number;
  NgayDangKy?: string;
  TenTinhTrang?: string;
  GhiChu?: string;
}

interface SelectOption {
  Id?: string;
  CampusID?: string;
  CampusName?: string;
  MaLyDo?: string;
  TenLyDo?: string;
  MaDoiTuong?: string;
  TenDoiTuong?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2331, 2334, 2340, 2345, 2352, 2358, 2363, 2368
 */
export function ConfirmationLetterScreen(): React.ReactElement {
  const userId = useAppSelector((s) => s.userState.userId);
  const customer = AppUtils.CUSTOMER || 'HCMUTE';

  const [registered, setRegistered] = useState<RegisteredLetter[]>([]);
  const [orderTypes, setOrderTypes] = useState<ConfirmingOrderType[]>([]);
  const [campuses, setCampuses] = useState<SelectOption[]>([]);
  const [reasons, setReasons] = useState<SelectOption[]>([]);
  const [objects, setObjects] = useState<SelectOption[]>([]);

  const [selectedOrder, setSelectedOrder] = useState<ConfirmingOrderType | null>(null);
  const [selectedCampusId, setSelectedCampusId] = useState('');
  const [selectedReasonCode, setSelectedReasonCode] = useState('');
  const [selectedObjectCode, setSelectedObjectCode] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [note, setNote] = useState('');
  const [yearStudy, setYearStudy] = useState('');
  const [termId, setTermId] = useState('');

  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const ytList = await studentService.getYearStudyAndTerm().catch(() => []);
      const currentYT = Array.isArray(ytList) ? ytList[0] : undefined;
      const ys = currentYT?.YearStudy ?? yearStudy;
      const tid = currentYT?.TermID ?? termId;
      if (ys) setYearStudy(ys);
      if (tid) setTermId(tid);

      const [regRes, typesRes] = await Promise.all([
        customer === 'UEL' && userId
          ? studentService.fetchStudentConfirmingOrderRegistedUel({
              StudentID: userId,
              YearStudy: ys,
              TermID: tid,
            })
          : studentService.fetchStudentConfirmingOrderRegisted(),
        studentService.fetchConfirmingOrders().catch(() => []),
      ]);
      setRegistered(Array.isArray(regRes) ? (regRes as RegisteredLetter[]) : []);
      const types = Array.isArray(typesRes) ? (typesRes as ConfirmingOrderType[]) : [];
      setOrderTypes(types);
      if (types[0] && !selectedOrder) setSelectedOrder(types[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách giấy xác nhận');
    } finally {
      setLoading(false);
    }
  }, [customer, selectedOrder, termId, userId, yearStudy]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadCatalogsForOrder = async (order: ConfirmingOrderType) => {
    setSelectedOrder(order);
    try {
      const [campusRes, reasonRes, objectRes] = await Promise.all([
        customer === 'HUFLIT'
          ? studentService.fetchConfirmingOrderCampusHuflit().catch(() => [])
          : studentService.fetchConfirmingOrderCampus().catch(() => []),
        customer === 'PNT'
          ? studentService.fetchConfirmingOrderReasonsPnt().catch(() => [])
          : studentService.fetchConfirmingOrderReasons(order.ConfirmingOrderID).catch(() => []),
        studentService.fetchConfirmingOrderObjects(order.ConfirmingOrderID).catch(() => []),
      ]);
      setCampuses(Array.isArray(campusRes) ? (campusRes as SelectOption[]) : []);
      setReasons(Array.isArray(reasonRes) ? (reasonRes as SelectOption[]) : []);
      setObjects(Array.isArray(objectRes) ? (objectRes as SelectOption[]) : []);
    } catch {
      // Optional catalogs per tenant
    }
  };

  const buildSubmitPayload = (orderId: string): ConfirmingOrderSubmitRequest => {
    const num = Number.parseInt(quantity, 10) || 1;
    switch (customer) {
      case 'HCMUTE':
        return {
          ConfirmingOrderID: orderId,
          RegistNumb: num,
          YearStudy: yearStudy,
          TermID: termId,
          PrintYearStudy: yearStudy,
          PrintTermID: termId,
        };
      case 'UKH':
        return {
          ConfirmingOrderID: orderId,
          Number: num,
          Note: note,
          NamHoc: yearStudy,
          HocKy: termId,
          YearStudy: yearStudy,
          TermID: termId,
          CoSoNhan: selectedCampusId,
        };
      case 'PNT':
        return {
          ConfirmingOrderID: orderId,
          Number: num,
          YearStudy: yearStudy,
          TermID: termId,
          Note: note,
        };
      case 'HUFLIT':
        return {
          ConfirmingOrderID: orderId,
          CampusID: selectedCampusId,
          NoiDung: note,
        };
      case 'UEL':
        return {
          ConfirmingOrderID: orderId,
          Number: num,
          CoSoNhan: selectedCampusId,
          TermID: termId,
          YearStudy: yearStudy,
        };
      default:
        return { ConfirmingOrderID: orderId, Number: num, Note: note };
    }
  };

  const handleSubmit = async () => {
    if (!selectedOrder) {
      Alert.alert('Thông báo', 'Vui lòng chọn loại giấy xác nhận.');
      return;
    }
    setSubmitting(true);
    try {
      if (customer === 'CTIM') {
        await studentService.registConfirmingOrderCtim({
          ConfirmingOrderID: selectedOrder.ConfirmingOrderID,
          RegistNumb: Number.parseInt(quantity, 10) || 1,
          YearStudy: yearStudy,
          TermID: termId,
          PrintYearStudy: yearStudy,
          PrintTermID: termId,
          MaLyDo: selectedReasonCode || undefined,
          ObjectST: selectedObjectCode || undefined,
        });
      } else {
        await studentService.registConfirmingOrder(buildSubmitPayload(selectedOrder.ConfirmingOrderID));
      }
      setSheetOpen(false);
      setNote('');
      Alert.alert('Thành công', 'Đăng ký giấy xác nhận thành công.');
      await load();
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Đăng ký giấy xác nhận thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item: RegisteredLetter) => {
    const targetId = item.AutoID ?? item.ID ?? '';
    if (!targetId) return;
    Alert.alert('Thông báo', 'Bạn có chắc muốn hủy đơn xin giấy xác nhận này không?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          void studentService
            .removeConfirmationLetter(targetId, customer === 'CTIM')
            .then(() => load())
            .catch(() => Alert.alert('Lỗi', 'Hủy đăng ký giấy xác nhận thất bại.'));
        },
      },
    ]);
  };

  return (
    <ScreenScaffold title="Giấy xác nhận sinh viên">
      <Pressable
        style={styles.btn}
        onPress={() => {
          if (selectedOrder) void loadCatalogsForOrder(selectedOrder);
          setSheetOpen(true);
        }}
      >
        <Text style={styles.btnText}>Đăng ký giấy xác nhận</Text>
      </Pressable>

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={registered.length === 0}
        emptyMessage="Bạn chưa đăng ký giấy xác nhận nào."
        onRetry={load}
      >
        {registered.map((item, idx) => (
          <View key={item.AutoID ?? item.ID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.ConfirmingOrderName ?? 'Giấy xác nhận'}</Text>
            <ListKeyValue label="Số lượng" value={String(item.Number ?? item.SoLuong ?? 1)} />
            <ListKeyValue label="Ngày đăng ký" value={item.NgayDangKy ?? '—'} />
            <ListKeyValue label="Trạng thái" value={item.TenTinhTrang ?? '—'} />
            {item.GhiChu ? <Text style={styles.meta}>Ghi chú: {item.GhiChu}</Text> : null}
            <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteBtnText}>Hủy đăng ký</Text>
            </Pressable>
          </View>
        ))}
      </AsyncStateView>

      <Modal visible={sheetOpen} transparent animationType="slide" onRequestClose={() => setSheetOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Đăng ký giấy xác nhận ({customer})</Text>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Loại giấy xác nhận</Text>
              <View style={styles.chipWrap}>
                {orderTypes.map((o) => (
                  <Pressable
                    key={o.ConfirmingOrderID}
                    style={[styles.chip, selectedOrder?.ConfirmingOrderID === o.ConfirmingOrderID && styles.chipActive]}
                    onPress={() => void loadCatalogsForOrder(o)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedOrder?.ConfirmingOrderID === o.ConfirmingOrderID && styles.chipTextActive,
                      ]}
                    >
                      {o.ConfirmingOrderName}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {campuses.length > 0 ? (
                <>
                  <Text style={styles.label}>Cơ sở nhận</Text>
                  <View style={styles.chipWrap}>
                    {campuses.map((c, idx) => {
                      const cid = c.CampusID ?? c.Id ?? String(idx);
                      return (
                        <Pressable
                          key={cid}
                          style={[styles.chip, selectedCampusId === cid && styles.chipActive]}
                          onPress={() => setSelectedCampusId(cid)}
                        >
                          <Text style={[styles.chipText, selectedCampusId === cid && styles.chipTextActive]}>
                            {c.CampusName ?? cid}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}

              {reasons.length > 0 ? (
                <>
                  <Text style={styles.label}>Lý do</Text>
                  <View style={styles.chipWrap}>
                    {reasons.map((r, idx) => {
                      const rid = r.MaLyDo ?? String(idx);
                      return (
                        <Pressable
                          key={rid}
                          style={[styles.chip, selectedReasonCode === rid && styles.chipActive]}
                          onPress={() => setSelectedReasonCode(rid)}
                        >
                          <Text style={[styles.chipText, selectedReasonCode === rid && styles.chipTextActive]}>
                            {r.TenLyDo ?? rid}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}

              {objects.length > 0 ? (
                <>
                  <Text style={styles.label}>Đối tượng</Text>
                  <View style={styles.chipWrap}>
                    {objects.map((o, idx) => {
                      const oid = o.MaDoiTuong ?? String(idx);
                      return (
                        <Pressable
                          key={oid}
                          style={[styles.chip, selectedObjectCode === oid && styles.chipActive]}
                          onPress={() => setSelectedObjectCode(oid)}
                        >
                          <Text style={[styles.chipText, selectedObjectCode === oid && styles.chipTextActive]}>
                            {o.TenDoiTuong ?? oid}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}

              <Text style={styles.label}>Số lượng</Text>
              <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} keyboardType="numeric" />

              <Text style={styles.label}>Ghi chú / Nội dung</Text>
              <TextInput style={styles.input} value={note} onChangeText={setNote} placeholder="Nhập ghi chú..." />
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setSheetOpen(false)}>
                <Text style={styles.cancelBtnText}>Đóng</Text>
              </Pressable>
              <Pressable
                style={[styles.submitBtn, submitting && styles.disabledBtn]}
                disabled={submitting}
                onPress={() => void handleSubmit()}
              >
                <Text style={styles.btnText}>{submitting ? 'Đang gửi...' : 'Xác nhận'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  btn: { backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900 },
  meta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary },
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
  modalBody: { maxHeight: 400 },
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
  modalActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  cancelBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
  },
  cancelBtnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.textPrimary },
  submitBtn: { flex: 1, backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  disabledBtn: { opacity: 0.6 },
});
