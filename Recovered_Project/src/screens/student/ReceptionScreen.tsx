import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { healthcareService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface ReceptionItem {
  id?: string;
  BacSi?: string;
  LoaiBenh?: string;
  NgayKham?: string;
  ChanDoan?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2282 (ReceptionScreen - Health Care)
 */
export function ReceptionScreen(): React.ReactElement {
  const { data, loading, error, reload } = useAsyncResource<ReceptionItem[]>(
    async () => {
      const res = await healthcareService.fetchReception();
      return Array.isArray(res) ? (res as ReceptionItem[]) : [];
    },
    []
  );

  return (
    <ScreenScaffold title="Tiếp nhận & Khám bệnh">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Chưa có lịch sử tiếp nhận y tế."
        onRetry={reload}
      >
        {data.map((r, idx) => (
          <View key={r.id ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{r.LoaiBenh ?? 'Khám bệnh'}</Text>
            <ListKeyValue label="Bác sĩ" value={r.BacSi ?? '—'} />
            <ListKeyValue label="Ngày khám" value={r.NgayKham ?? '—'} />
            <ListKeyValue label="Chẩn đoán" value={r.ChanDoan ?? '—'} />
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
