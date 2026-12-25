import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface CampusItem {
  CampusID: string;
  CampusName: string;
}

interface BuildingItem {
  BuildingID: string;
  BuildingName: string;
}

interface EmptyRoomItem {
  RoomID: string;
  RoomName?: string;
  SucChuaHoc?: number;
  RoomTypeID?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2320 & 2321 (RoomBorrowScreen)
 * Verified payloads:
 * - POST /api/professor/GetEmptyRooms { Date, PeriodID, NumberOfPeriods, BuildingID, CampusID }
 * - POST api/professor/BorrowRoomSubmit { RegistDate, YearStudy, TermId, RoomId, LyDo, PeriodID, NumberOfPeriods, BeginPeriod, EndPeriod, LyDoKhac, SDT }
 */
export function RoomBorrowScreen(): React.ReactElement {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { yearStudy = '', semesterId = '' } = (route.params ?? {}) as {
    yearStudy?: string;
    semesterId?: string;
  };

  const [campuses, setCampuses] = useState<CampusItem[]>([]);
  const [buildings, setBuildings] = useState<BuildingItem[]>([]);
  const [selectedCampusId, setSelectedCampusId] = useState('');
  const [selectedBuildingId, setSelectedBuildingId] = useState('');
  const [dateStr, setDateStr] = useState('25/12/2026');
  const [startPeriod, setStartPeriod] = useState('1');
  const [endPeriod, setEndPeriod] = useState('3');
  const [reason, setReason] = useState('');
  const [phone, setPhone] = useState('');
  const [emptyRooms, setEmptyRooms] = useState<EmptyRoomItem[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState('');

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCampuses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await lecturerService.fetchProfessorCampusAndBuilding()) as {
        dtCoSos?: CampusItem[];
        dtToaNhas?: BuildingItem[];
      };
      const cs = res?.dtCoSos ?? [];
      const bds = res?.dtToaNhas ?? [];
      setCampuses(cs);
      setBuildings(bds);
      if (cs[0]) setSelectedCampusId(cs[0].CampusID);
      if (bds[0]) setSelectedBuildingId(bds[0].BuildingID);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh mục cơ sở và dãy nhà');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCampuses();
  }, [loadCampuses]);

  const handleFindRooms = async () => {
    const start = Number.parseInt(startPeriod, 10) || 1;
    const end = Number.parseInt(endPeriod, 10) || start;
    setSearching(true);
    try {
      const res = await lecturerService.fetchProfessorEmptyRooms({
        Date: dateStr.trim(),
        PeriodID: start,
        NumberOfPeriods: Math.max(1, end - start + 1),
        BuildingID: selectedBuildingId,
        CampusID: selectedCampusId,
      });
      const list = Array.isArray(res) ? (res as EmptyRoomItem[]) : [];
      setEmptyRooms(list);
      if (list[0]) setSelectedRoomId(list[0].RoomID);
    } catch (err) {
      Alert.alert('Lỗi tìm phòng', err instanceof Error ? err.message : 'Không tìm thấy phòng trống.');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedRoomId) {
      Alert.alert('Thông báo', 'Vui lòng chọn phòng cần mượn.');
      return;
    }
    const start = Number.parseInt(startPeriod, 10) || 1;
    const end = Number.parseInt(endPeriod, 10) || start;
    setSubmitting(true);
    try {
      await lecturerService.submitLecturerRequestRoom({
        RegistDate: dateStr.trim(),
        YearStudy: yearStudy,
        TermId: semesterId,
        RoomId: selectedRoomId,
        LyDo: reason.trim(),
        PeriodID: start,
        NumberOfPeriods: Math.max(1, end - start + 1),
        BeginPeriod: start,
        EndPeriod: end,
        LyDoKhac: reason.trim(),
        SDT: phone.trim(),
      });
      Alert.alert('Thành công', 'Đăng ký mượn phòng thành công.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Thất bại', err instanceof Error ? err.message : 'Đăng ký mượn phòng thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title="Đăng ký mượn phòng" subtitle={`${yearStudy} • ${semesterId}`}>
      <AsyncStateView loading={loading} error={error} isEmpty={false} emptyMessage="" onRetry={loadCampuses}>
        <View style={styles.card}>
          <Text style={styles.label}>Cơ sở</Text>
          <View style={styles.chipWrap}>
            {campuses.map((c) => (
              <Pressable
                key={c.CampusID}
                style={[styles.chip, selectedCampusId === c.CampusID && styles.chipActive]}
                onPress={() => setSelectedCampusId(c.CampusID)}
              >
                <Text style={[styles.chipText, selectedCampusId === c.CampusID && styles.chipTextActive]}>
                  {c.CampusName}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Dãy nhà</Text>
          <View style={styles.chipWrap}>
            {buildings.map((b) => (
              <Pressable
                key={b.BuildingID}
                style={[styles.chip, selectedBuildingId === b.BuildingID && styles.chipActive]}
                onPress={() => setSelectedBuildingId(b.BuildingID)}
              >
                <Text style={[styles.chipText, selectedBuildingId === b.BuildingID && styles.chipTextActive]}>
                  {b.BuildingName}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Ngày mượn (DD/MM/YYYY)</Text>
          <TextInput style={styles.input} value={dateStr} onChangeText={setDateStr} />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.half]}
              value={startPeriod}
              onChangeText={setStartPeriod}
              keyboardType="numeric"
              placeholder="Tiết BĐ"
            />
            <TextInput
              style={[styles.input, styles.half]}
              value={endPeriod}
              onChangeText={setEndPeriod}
              keyboardType="numeric"
              placeholder="Tiết KT"
            />
          </View>
          <Pressable style={styles.outlineBtn} onPress={() => void handleFindRooms()}>
            <Text style={styles.outlineBtnText}>{searching ? 'Đang tìm phòng...' : 'Tìm phòng trống'}</Text>
          </Pressable>
        </View>

        {emptyRooms.map((r) => (
          <Pressable
            key={r.RoomID}
            style={[styles.card, selectedRoomId === r.RoomID && styles.selectedCard]}
            onPress={() => setSelectedRoomId(r.RoomID)}
          >
            <ListKeyValue label="Phòng" value={r.RoomName ?? r.RoomID} />
            <ListKeyValue label="Sức chứa" value={String(r.SucChuaHoc ?? '—')} />
          </Pressable>
        ))}

        <View style={styles.card}>
          <Text style={styles.label}>Lý do mượn phòng</Text>
          <TextInput style={styles.input} value={reason} onChangeText={setReason} placeholder="Nhập lý do..." />
          <Text style={styles.label}>Số điện thoại liên hệ</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Pressable
            style={[styles.primaryBtn, submitting && styles.disabled]}
            disabled={submitting}
            onPress={() => void handleSubmit()}
          >
            <Text style={styles.primaryBtnText}>{submitting ? 'Đang gửi...' : 'Gửi yêu cầu mượn phòng'}</Text>
          </Pressable>
        </View>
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
    gap: 8,
  },
  selectedCard: { borderColor: Colors.primary.p900, backgroundColor: Colors.primary.p50 },
  label: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary },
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
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  outlineBtn: { backgroundColor: Colors.primary.p50, padding: 10, borderRadius: 8, alignItems: 'center' },
  outlineBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
  primaryBtn: { backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
});

