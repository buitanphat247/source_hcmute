import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface CertificateItem {
  CertificateID?: string;
  CertificateType?: string;
  ExamDate?: string;
  Status?: string;
  Mark?: number | string;
  Listening?: number | string;
  Speaking?: number | string;
  Reading?: number | string;
  Writting?: number | string;
  Note?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2314 (CertificateScreen)
 */
export function CertificateScreen(): React.ReactElement {
  const { data, loading, error, reload } = useAsyncResource<CertificateItem[]>(
    async () => {
      const res = await studentService.fetchCertificate();
      return Array.isArray(res) ? (res as CertificateItem[]) : [];
    },
    []
  );

  return (
    <ScreenScaffold title="Chứng chỉ ngoại ngữ & tin học">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Chưa có thông tin chứng chỉ."
        onRetry={reload}
      >
        {data.map((c, idx) => (
          <View key={c.CertificateID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{c.CertificateType ?? 'Chứng chỉ'}</Text>
            <ListKeyValue label="Mã chứng chỉ" value={c.CertificateID ?? '—'} />
            <ListKeyValue label="Ngày thi" value={c.ExamDate ?? '—'} />
            <ListKeyValue label="Điểm tổng" value={String(c.Mark ?? '—')} />
            {c.Listening !== undefined ? <ListKeyValue label="Nghe" value={String(c.Listening)} /> : null}
            {c.Speaking !== undefined ? <ListKeyValue label="Nói" value={String(c.Speaking)} /> : null}
            {c.Reading !== undefined ? <ListKeyValue label="Đọc" value={String(c.Reading)} /> : null}
            {c.Writting !== undefined ? <ListKeyValue label="Viết" value={String(c.Writting)} /> : null}
            <ListKeyValue label="Tình trạng" value={c.Status ?? '—'} />
            {c.Note ? <Text style={styles.note}>{c.Note}</Text> : null}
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
  note: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary, marginTop: 4 },
});
