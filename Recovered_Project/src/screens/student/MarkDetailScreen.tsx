import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService, studentService } from '../../services';
import { useAppSelector } from '../../store';
import { Colors, Fonts } from '../../utils';

interface MarkComponentItem {
  MarkName?: string;
  Weight?: number;
  Mark?: number | string;
}

interface MarkDetailResponse {
  CurriculumName?: string;
  CurriculumID?: string;
  Credits?: number;
  TotalMark?: number | string;
  Mark10?: number | string;
  Mark4?: number | string;
  MarkLetter?: string;
  IsPass?: boolean;
  ChiTietDiem?: MarkComponentItem[];
}

/**
 * Reconstructed 1:1 from Metro Module 2212 (MarkDetailScreen / BottomSheet)
 */
export function MarkDetailScreen(): React.ReactElement {
  const route = useRoute<any>();
  const role = useAppSelector((s) => s.userState.role);
  const { studyUnitId = '', studentId, curriculumName } = (route.params ?? {}) as {
    studyUnitId?: string;
    studentId?: string;
    curriculumName?: string;
  };

  const [detail, setDetail] = useState<MarkDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!studyUnitId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res =
        role === 'GV' && studentId
          ? await lecturerService.fetchMarkDetailByAdvisor({ p1: studentId, p2: studyUnitId })
          : await studentService.fetchMarkDetail(studyUnitId);
      setDetail((res ?? null) as MarkDetailResponse | null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải chi tiết điểm học phần');
    } finally {
      setLoading(false);
    }
  }, [role, studentId, studyUnitId]);

  useEffect(() => {
    void load();
  }, [load]);

  const statusText = detail?.IsPass === true ? 'Đạt' : detail?.IsPass === false ? 'Không đạt' : 'Chưa xác định';

  return (
    <ScreenScaffold title="Chi tiết điểm học phần" subtitle={curriculumName ?? detail?.CurriculumName ?? studyUnitId}>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={!detail}
        emptyMessage="Chưa có chi tiết điểm cho học phần này."
        onRetry={load}
      >
        <View style={styles.card}>
          <Text style={styles.title}>{detail?.CurriculumName ?? curriculumName ?? 'Học phần'}</Text>
          <ListKeyValue label="Mã LHP / HP" value={detail?.CurriculumID ?? studyUnitId} />
          <ListKeyValue label="Số tín chỉ" value={String(detail?.Credits ?? '—')} />
          <ListKeyValue label="Điểm hệ 10" value={String(detail?.Mark10 ?? detail?.TotalMark ?? '—')} />
          <ListKeyValue label="Điểm hệ 4" value={String(detail?.Mark4 ?? '—')} />
          <ListKeyValue label="Điểm chữ" value={detail?.MarkLetter ?? '—'} />
          <ListKeyValue label="Kết quả" value={statusText} />
        </View>
        {(detail?.ChiTietDiem ?? []).map((comp, idx) => (
          <View key={comp.MarkName ?? String(idx)} style={styles.card}>
            <ListKeyValue
              label={`${comp.MarkName ?? 'Điểm thành phần'}${comp.Weight ? ` (${comp.Weight}%)` : ''}`}
              value={String(comp.Mark ?? '—')}
            />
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
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
});
