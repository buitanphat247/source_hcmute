import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface RequestedRoomItem {
  ID?: string;
  RoomID?: string;
  RegistDate?: string;
  PeriodID?: number | string;
  NumberOfPeriods?: number | string;
  NoiDungDK?: string;
  PhanHoi?: string;
  TinhTrang?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2317 & 2318 (RequestedRoomScreen)
 */
export function RequestedRoomScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [rooms, setRooms] = useState<RequestedRoomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (yt?: YearTermResponse) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const list = await lecturerService.getYearStudyAndTerm();
        const arr = Array.isArray(list) ? (list as YearTermResponse[]) : [];
        setYearTerms(arr);
        target = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const res = await lecturerService.fetchProfessorRequestedRooms({
          YearStudy: target.YearStudy,
          TermId: target.TermID,
        });
        setRooms(Array.isArray(res) ? (res as RequestedRoomItem[]) : []);
      } else {
        setRooms([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách mượn phòng');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = (item: RequestedRoomItem) => {
    if (!item.ID) return;
    Alert.alert('Xác nhận', 'Bạn có muốn hủy đăng ký mượn phòng?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          void lecturerService
            .removeProfessorRequestedRoom(item.ID ?? '')
            .then(() => load(selectedYT ?? undefined))
            .catch(() => Alert.alert('Lỗi', 'Hủy đăng ký mượn phòng thất bại.'));
        },
      },
    ]);
  };

  return (
    <ScreenScaffold title="Quản lý mượn phòng" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
      <Pressable
        style={styles.primaryBtn}
        onPress={() =>
          navigation.navigate('RoomBorrowScreen', {
            yearStudy: selectedYT?.YearStudy ?? '',
            semesterId: selectedYT?.TermID ?? '',
          })
        }
      >
        <Text style={styles.primaryBtnText}>+ Đăng ký mượn phòng mới</Text>
      </Pressable>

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
        isEmpty={rooms.length === 0}
        emptyMessage="Chưa có yêu cầu mượn phòng nào."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {rooms.map((r, idx) => (
          <View key={r.ID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>Phòng {r.RoomID ?? '—'}</Text>
            <ListKeyValue label="Ngày mượn" value={r.RegistDate ?? '—'} />
            <ListKeyValue label="Tiết BĐ / Số tiết" value={`${r.PeriodID ?? '—'} / ${r.NumberOfPeriods ?? '—'}`} />
            <ListKeyValue label="Nội dung" value={r.NoiDungDK ?? '—'} />
            <ListKeyValue label="Tình trạng" value={r.TinhTrang ?? '—'} />
            {r.PhanHoi ? <ListKeyValue label="Phản hồi" value={r.PhanHoi} /> : null}
            <Pressable style={styles.deleteBtn} onPress={() => handleDelete(r)}>
              <Text style={styles.deleteBtnText}>Hủy đăng ký</Text>
            </Pressable>
          </View>
        ))}
      </AsyncStateView>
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
});
