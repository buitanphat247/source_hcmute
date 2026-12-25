import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { courseRegistrationService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface YearTermOption {
  YearStudy: string;
  TermID: string;
}

interface HistoryEntry {
  ScheduleStudyUnitID?: string;
  CurriculumName?: string;
  ActionName?: string;
  Action?: string;
  DateCreated?: string;
  NgayThaoTac?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2180 (CourseRegistrationHistoryScreen)
 */
export function CourseRegistrationHistoryScreen(): React.ReactElement {
  const [yearTerms, setYearTerms] = useState<YearTermOption[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermOption | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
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
        const res = await courseRegistrationService.fetchHistory({
          ReqParam1: target.YearStudy,
          ReqParam2: target.TermID,
        });
        setHistory(Array.isArray(res) ? (res as HistoryEntry[]) : []);
      } else {
        setHistory([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch sử đăng ký học phần');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenScaffold title="Lịch sử đăng ký học phần" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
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
        isEmpty={history.length === 0}
        emptyMessage="Không có lịch sử thao tác ĐKHP trong học kỳ này."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {history.map((h, idx) => (
          <View key={`${h.ScheduleStudyUnitID ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{h.CurriculumName ?? h.ScheduleStudyUnitID ?? 'Học phần'}</Text>
            <ListKeyValue label="Thao tác" value={h.ActionName ?? h.Action ?? '—'} />
            <ListKeyValue label="Mã LHP" value={h.ScheduleStudyUnitID ?? '—'} />
            <ListKeyValue label="Thời gian" value={h.DateCreated ?? h.NgayThaoTac ?? '—'} />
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
