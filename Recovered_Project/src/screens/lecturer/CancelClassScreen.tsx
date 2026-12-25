import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface CancelClassItem {
  ID?: string;
  ScheduleStudyUnitID?: string;
  CurriculumName?: string;
  RoomID?: string;
  Ngay?: string;
  BeginDate?: string;
  PeriodID?: number;
  BeginPeriod?: number;
  EndPeriod?: number;
  NumberOfPeriods?: number;
  TinhTrang?: string;
  TenTinhTrang?: string;
  Note?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2305 & 2306 (CancelClassScreen)
 * Verified delete payload: POST api/professor/HuyBuoiBaoNghi { ID, RoomID, Ngay, PeriodID, NumberOfPeriods }
 */
export function CancelClassScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [items, setItems] = useState<CancelClassItem[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (yt?: YearTermResponse) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const [list, dictRes] = await Promise.all([
          lecturerService.getYearStudyAndTerm(),
          lecturerService.fetchCancelMakeupClassStatusDictionary().catch(() => []),
        ]);
        if (Array.isArray(dictRes)) {
          const map: Record<string, string> = {};
          for (const d of dictRes as Array<{ MaTinhTrang?: string; TenTinhTrang?: string; Id?: string; Name?: string }>) {
            const k = d.MaTinhTrang ?? d.Id;
            const v = d.TenTinhTrang ?? d.Name;
            if (k && v) map[String(k)] = v;
          }
          setStatusMap(map);
        }
        const arr = Array.isArray(list) ? (list as YearTermResponse[]) : [];
        setYearTerms(arr);
        target = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const res = await lecturerService.fetchCancelClassRegistration({
          YearStudy: target.YearStudy,
          TermID: target.TermID,
        });
        setItems(Array.isArray(res) ? (res as CancelClassItem[]) : []);
      } else {
        setItems([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách báo nghỉ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = (item: CancelClassItem) => {
    if (!item.ID) return;
    Alert.alert('Xác nhận', 'Bạn có muốn hủy đăng ký báo nghỉ?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Hủy báo nghỉ',
        style: 'destructive',
        onPress: () => {
          const periodStart = item.PeriodID ?? item.BeginPeriod ?? 1;
          const periodEnd = item.EndPeriod ?? periodStart;
          void lecturerService
            .removeProfessorCancelClass({
              ID: item.ID ?? '',
              RoomID: item.RoomID ?? '',
              Ngay: item.Ngay ?? item.BeginDate ?? '',
              PeriodID: periodStart,
              NumberOfPeriods: item.NumberOfPeriods ?? Math.max(1, periodEnd - periodStart + 1),
            })
            .then(() => load(selectedYT ?? undefined))
            .catch(() => Alert.alert('Lỗi', 'Hủy đăng ký báo nghỉ thất bại.'));
        },
      },
    ]);
  };

  return (
    <ScreenScaffold title="Quản lý báo nghỉ" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
      <View style={styles.topActions}>
        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('RequestCancelClassScreen', {
              yearStudy: selectedYT?.YearStudy ?? '',
              termId: selectedYT?.TermID ?? '',
            })
          }
        >
          <Text style={styles.primaryBtnText}>+ Đăng ký báo nghỉ mới</Text>
        </Pressable>
        <Pressable style={styles.outlineBtn} onPress={() => navigation.navigate('MakeUpScreen')}>
          <Text style={styles.outlineBtnText}>Đăng ký dạy bù</Text>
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
        isEmpty={items.length === 0}
        emptyMessage="Chưa có lịch báo nghỉ nào."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {items.map((item, idx) => (
          <View key={item.ID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName ?? item.ScheduleStudyUnitID ?? 'Lớp học phần'}</Text>
            <ListKeyValue label="Ngày nghỉ" value={item.Ngay ?? item.BeginDate ?? '—'} />
            <ListKeyValue label="Phòng" value={item.RoomID ?? '—'} />
            <ListKeyValue
              label="Tình trạng"
              value={item.TenTinhTrang ?? (item.TinhTrang ? statusMap[item.TinhTrang] ?? item.TinhTrang : '—')}
            />
            {item.Note ? <Text style={styles.meta}>Lý do: {item.Note}</Text> : null}
            <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteBtnText}>Hủy báo nghỉ</Text>
            </Pressable>
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  topActions: { flexDirection: 'row', gap: 8 },
  primaryBtn: { flex: 1, backgroundColor: Colors.primary.p900, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  primaryBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.white },
  outlineBtn: { backgroundColor: Colors.primary.p50, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  outlineBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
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
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900 },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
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
