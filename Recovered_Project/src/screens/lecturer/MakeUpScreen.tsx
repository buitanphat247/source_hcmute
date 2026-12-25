import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface MakeUpRegistrationItem {
  ID?: string;
  CurriculumName?: string;
  RegistDate?: string;
  BeginPeriod?: string | number;
  NumberPeriod?: string | number;
  Room?: string;
  TenTinhTrang?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2309 & 1665 (MakeUpScreen)
 * Verified DTOs:
 * - POST api/professor/getPhongTrong { WeekScheduleID, RegistDate, RegistPeriodID, RegistNumberOfPeriods, RegistRoomTypeID, RegistCapacity, RegistRoomID, Other }
 * - POST api/professor/DangKyBaoDay { WeekScheduleId, RegistDate, BeginPeriod, NumberPeriod, RoomStyle, RoomLimit, Room, OldId, Reason, Note }
 */
export function MakeUpScreen(): React.ReactElement {
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [tab, setTab] = useState<'registered' | 'assigned'>('registered');
  const [items, setItems] = useState<MakeUpRegistrationItem[]>([]);
  const [assignedRooms, setAssignedRooms] = useState<MakeUpRegistrationItem[]>([]);
  const [formHint, setFormHint] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [weekScheduleId, setWeekScheduleId] = useState('');
  const [registDate, setRegistDate] = useState('26/12/2026');
  const [startPeriod, setStartPeriod] = useState('1');
  const [endPeriod, setEndPeriod] = useState('3');
  const [roomTypeId, setRoomTypeId] = useState('LT');
  const [capacity, setCapacity] = useState('60');
  const [selectedRoom, setSelectedRoom] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (yt?: YearTermResponse) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const [list, formInfo] = await Promise.all([
          lecturerService.getYearStudyAndTerm(),
          lecturerService.fetchCancelMakeupFormInfo().catch(() => null),
        ]);
        if (formInfo && typeof formInfo === 'object') {
          const note = (formInfo as { GhiChu?: string; Note?: string }).GhiChu ??
            (formInfo as { Note?: string }).Note ??
            '';
          if (note) setFormHint(note);
        }
        const arr = Array.isArray(list) ? (list as YearTermResponse[]) : [];
        setYearTerms(arr);
        target = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const [res, assignedRes] = await Promise.all([
          lecturerService.fetchMakeUpRegistration({
            YearStudy: target.YearStudy,
            TermID: target.TermID,
          }),
          lecturerService
            .fetchAssignedRoomMakeUpRegistration({
              YearStudy: target.YearStudy,
              TermID: target.TermID,
            })
            .catch(() => []),
        ]);
        setItems(Array.isArray(res) ? (res as MakeUpRegistrationItem[]) : []);
        setAssignedRooms(Array.isArray(assignedRes) ? (assignedRes as MakeUpRegistrationItem[]) : []);
      } else {
        setItems([]);
        setAssignedRooms([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách đăng ký dạy bù');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleFindRoom = async () => {
    const start = Number.parseInt(startPeriod, 10) || 1;
    const end = Number.parseInt(endPeriod, 10) || start;
    const numPeriods = Math.max(1, end - start + 1);
    try {
      const res = await lecturerService.fetchAvailableRoomForMakeupClass({
        WeekScheduleID: weekScheduleId.trim(),
        RegistDate: registDate.trim(),
        RegistPeriodID: String(start),
        RegistNumberOfPeriods: String(numPeriods),
        RegistRoomTypeID: roomTypeId.trim(),
        RegistCapacity: capacity.trim(),
        RegistRoomID: selectedRoom.trim(),
        Other: '',
      });
      const firstRoom = Array.isArray(res) ? (res[0] as { RoomID?: string } | undefined)?.RoomID : '';
      if (firstRoom) setSelectedRoom(firstRoom);
      Alert.alert('Tìm phòng', firstRoom ? `Tìm thấy phòng trống: ${firstRoom}` : 'Không có phòng trống phù hợp.');
    } catch (err) {
      Alert.alert('Lỗi', err instanceof Error ? err.message : 'Không tìm thấy phòng trống.');
    }
  };

  const handleSubmit = async () => {
    const start = Number.parseInt(startPeriod, 10) || 1;
    const end = Number.parseInt(endPeriod, 10) || start;
    const numPeriods = Math.max(1, end - start + 1);
    setSubmitting(true);
    try {
      await lecturerService.submitLecturerMakeupRegistration({
        WeekScheduleId: weekScheduleId.trim(),
        RegistDate: registDate.trim(),
        BeginPeriod: String(start),
        NumberPeriod: String(numPeriods),
        RoomStyle: roomTypeId.trim(),
        RoomLimit: capacity.trim(),
        Room: selectedRoom.trim(),
        Reason: '',
        Note: '',
      });
      setModalOpen(false);
      Alert.alert('Thành công', 'Đăng ký dạy bù thành công.');
      await load(selectedYT ?? undefined);
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Đăng ký dạy bù thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item: MakeUpRegistrationItem) => {
    if (!item.ID) return;
    Alert.alert('Xác nhận', 'Bạn có muốn hủy đăng ký báo bù?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          void lecturerService
            .removeLecturerMakeupRequest({ Id: item.ID ?? '' })
            .then(() => load(selectedYT ?? undefined))
            .catch(() => Alert.alert('Lỗi', 'Hủy đăng ký báo bù thất bại.'));
        },
      },
    ]);
  };

  const activeList = tab === 'registered' ? items : assignedRooms;

  return (
    <ScreenScaffold title="Quản lý dạy bù" subtitle={formHint || (selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined)}>
      <Pressable style={styles.primaryBtn} onPress={() => setModalOpen(true)}>
        <Text style={styles.primaryBtnText}>+ Đăng ký lịch dạy bù</Text>
      </Pressable>

      <View style={styles.row}>
        <Pressable
          style={[styles.chip, tab === 'registered' && styles.chipActive]}
          onPress={() => setTab('registered')}
        >
          <Text style={[styles.chipText, tab === 'registered' && styles.chipTextActive]}>
            Đã đăng ký ({items.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.chip, tab === 'assigned' && styles.chipActive]}
          onPress={() => setTab('assigned')}
        >
          <Text style={[styles.chipText, tab === 'assigned' && styles.chipTextActive]}>
            Phòng được cấp ({assignedRooms.length})
          </Text>
        </Pressable>
      </View>

      {yearTerms.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {yearTerms.map((yt) => {
            const active = selectedYT?.YearStudy === yt.YearStudy && selectedYT?.TermID === yt.TermID;
            return (
              <Pressable
                key={`${yt.YearStudy}-${yt.TermID}`}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setSelectedYT(yt);
                  void load(yt);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {yt.YearStudy} ({yt.TermID})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={activeList.length === 0}
        emptyMessage="Chưa có lịch đăng ký dạy bù."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {activeList.map((item, idx) => (
          <View key={item.ID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName ?? 'Buổi dạy bù'}</Text>
            <ListKeyValue label="Ngày dạy bù" value={item.RegistDate ?? '—'} />
            <ListKeyValue label="Tiết BĐ / Số tiết" value={`${item.BeginPeriod ?? '—'} / ${item.NumberPeriod ?? '—'}`} />
            <ListKeyValue label="Phòng" value={item.Room ?? '—'} />
            <ListKeyValue label="Tình trạng" value={item.TenTinhTrang ?? '—'} />
            <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteBtnText}>Hủy đăng ký</Text>
            </Pressable>
          </View>
        ))}
      </AsyncStateView>

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Đăng ký dạy bù</Text>
            <TextInput style={styles.input} value={weekScheduleId} onChangeText={setWeekScheduleId} placeholder="Mã WeekScheduleID" />
            <TextInput style={styles.input} value={registDate} onChangeText={setRegistDate} placeholder="Ngày (DD/MM/YYYY)" />
            <View style={styles.row}>
              <TextInput style={[styles.input, styles.half]} value={startPeriod} onChangeText={setStartPeriod} placeholder="Tiết BĐ" />
              <TextInput style={[styles.input, styles.half]} value={endPeriod} onChangeText={setEndPeriod} placeholder="Tiết KT" />
            </View>
            <View style={styles.row}>
              <TextInput style={[styles.input, styles.half]} value={roomTypeId} onChangeText={setRoomTypeId} placeholder="Loại phòng" />
              <TextInput style={[styles.input, styles.half]} value={capacity} onChangeText={setCapacity} placeholder="Sức chứa" />
            </View>
            <TextInput style={styles.input} value={selectedRoom} onChangeText={setSelectedRoom} placeholder="Phòng (tự tìm hoặc nhập)" />
            <Pressable style={styles.outlineBtn} onPress={() => void handleFindRoom()}>
              <Text style={styles.outlineBtnText}>Tìm phòng trống</Text>
            </Pressable>
            <View style={styles.row}>
              <Pressable style={styles.cancelBtn} onPress={() => setModalOpen(false)}>
                <Text style={styles.cancelText}>Đóng</Text>
              </Pressable>
              <Pressable
                style={[styles.submitBtn, submitting && styles.disabled]}
                disabled={submitting}
                onPress={() => void handleSubmit()}
              >
                <Text style={styles.primaryBtnText}>{submitting ? 'Đang gửi...' : 'Xác nhận'}</Text>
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
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.white },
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
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900 },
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
    gap: 8,
  },
  modalTitle: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.primary.p900 },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.regular,
    color: Colors.neutral.textPrimary,
  },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  outlineBtn: { backgroundColor: Colors.primary.p50, padding: 10, borderRadius: 8, alignItems: 'center' },
  outlineBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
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
  disabled: { opacity: 0.6 },
});
