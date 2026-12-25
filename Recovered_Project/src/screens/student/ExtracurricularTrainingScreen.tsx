import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface TrainingScoreRow {
  YearStudy?: string;
  TermID?: string;
  TongDiem?: number | string;
  LastScore?: number | string;
  XepLoai?: string;
  BehaviorScoreRank?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2216 (ExtracurricularTrainingScreen)
 */
export function ExtracurricularTrainingScreen(): React.ReactElement {
  const { data, loading, error, reload } = useAsyncResource<TrainingScoreRow[]>(
    async () => {
      const res = await studentService.fetchExtracurricularTraining();
      return Array.isArray(res) ? (res as TrainingScoreRow[]) : [];
    },
    []
  );

  return (
    <ScreenScaffold title="Điểm rèn luyện">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Chưa có dữ liệu điểm rèn luyện."
        onRetry={reload}
      >
        {data.map((r, idx) => (
          <View key={`${r.YearStudy ?? ''}-${r.TermID ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{r.YearStudy ?? '—'} • {r.TermID ?? '—'}</Text>
            <ListKeyValue label="Tổng điểm" value={String(r.LastScore ?? r.TongDiem ?? '—')} />
            <ListKeyValue label="Xếp loại" value={r.BehaviorScoreRank ?? r.XepLoai ?? '—'} />
          </View>
        ))}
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
    gap: 4,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
});
