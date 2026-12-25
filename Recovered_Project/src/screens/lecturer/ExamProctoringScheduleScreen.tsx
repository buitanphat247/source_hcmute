import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

interface ProctoringItem {
  MaHP?: string;
  CurriculumID?: string;
  TenHP?: string;
  CurriculumName?: string;
  NgayThi?: string;
  GioThi?: string;
  PhongThi?: string;
  GhiChu?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2241 (ExamProctoringScheduleScreen)
 */
export function ExamProctoringScheduleScreen(): React.ReactElement {
  const [search, setSearch] = useState('');
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [items, setItems] = useState<ProctoringItem[]>([]);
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
        const res = await lecturerService.fetchInstructorProctoringExamSchedule({
          YearStudy: target.YearStudy,
          TermId: target.TermID,
        });
        setItems(Array.isArray(res) ? (res as ProctoringItem[]) : []);
      } else {
        setItems([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch coi thi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return items;
    return items.filter((p) =>
      AppUtils.removeDiacritics(
        `${p.MaHP ?? p.CurriculumID ?? ''} ${p.TenHP ?? p.CurriculumName ?? ''} ${p.PhongThi ?? ''}`.toLowerCase()
      ).includes(q)
    );
  }, [items, search]);

  return (
    <ScreenScaffold title="Lịch coi thi giảng viên" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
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

      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm môn thi, mã học phần hoặc phòng..." />

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Không có lịch coi thi trong học kỳ."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {filtered.map((p, idx) => (
          <View key={`${p.MaHP ?? p.CurriculumID ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{p.TenHP ?? p.CurriculumName ?? 'Môn coi thi'}</Text>
            <ListKeyValue label="Mã học phần" value={p.MaHP ?? p.CurriculumID ?? '—'} />
            <ListKeyValue label="Ngày / Giờ thi" value={`${p.NgayThi ?? '—'} • ${p.GioThi ?? '—'}`} />
            <ListKeyValue label="Phòng thi" value={p.PhongThi ?? '—'} />
            {p.GhiChu ? <ListKeyValue label="Ghi chú" value={p.GhiChu} /> : null}
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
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
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
});
