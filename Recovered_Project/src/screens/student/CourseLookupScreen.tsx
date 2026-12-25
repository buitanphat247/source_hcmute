import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { courseRegistrationService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface YearTermOption {
  YearStudy: string;
  TermID: string;
}

interface LookupCourseItem {
  CurriculumID?: string;
  CurriculumName?: string;
  ScheduleStudyUnitAlias?: string;
  Credits?: number;
  ProfessorName?: string;
  Schedules?: string;
  ListOfClassStudentID?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2178 (CourseLookupScreen)
 */
export function CourseLookupScreen(): React.ReactElement {
  const [search, setSearch] = useState('');
  const [yearTerms, setYearTerms] = useState<YearTermOption[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermOption | null>(null);
  const [items, setItems] = useState<LookupCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (yt?: YearTermOption) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const list = await courseRegistrationService.fetchYearSemester();
        const arr = Array.isArray(list) ? (list as YearTermOption[]) : [];
        setYearTerms(arr);
        target = arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const res = await courseRegistrationService.searchCourseByIdOrName({
          ReqParam1: target.YearStudy,
          ReqParam2: target.TermID,
        });
        setItems(Array.isArray(res) ? (res as LookupCourseItem[]) : []);
      } else {
        setItems([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tra cứu học phần');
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
    return items.filter((c) =>
      AppUtils.removeDiacritics(
        `${c.CurriculumID ?? ''} ${c.CurriculumName ?? ''} ${c.ScheduleStudyUnitAlias ?? ''} ${c.ProfessorName ?? ''}`.toLowerCase()
      ).includes(q)
    );
  }, [items, search]);

  return (
    <ScreenScaffold title="Tra cứu học phần" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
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

      <SearchBar value={search} onChangeText={setSearch} placeholder="Nhập mã, tên học phần hoặc giảng viên..." />

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Không tìm thấy lớp học phần phù hợp."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {filtered.map((c, idx) => (
          <View key={`${c.ScheduleStudyUnitAlias ?? c.CurriculumID ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{c.CurriculumName ?? 'Học phần'}</Text>
            <ListKeyValue label="Mã HP / LHP" value={`${c.CurriculumID ?? '—'} • ${c.ScheduleStudyUnitAlias ?? '—'}`} />
            <ListKeyValue label="Số tín chỉ" value={String(c.Credits ?? '—')} />
            <ListKeyValue label="Giảng viên" value={c.ProfessorName ?? '—'} />
            <ListKeyValue label="Lịch học" value={c.Schedules ?? '—'} />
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
