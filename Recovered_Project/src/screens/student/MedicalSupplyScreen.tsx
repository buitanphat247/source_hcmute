import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { healthcareService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface MedicalSupplyItem {
  SoChungTu?: string;
  MaVatTu?: string;
  TenVatTu?: string;
  SoLuong?: number;
  NgayCap?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2285 (MedicalSupplyScreen)
 */
export function MedicalSupplyScreen(): React.ReactElement {
  const { data, loading, error, reload } = useAsyncResource<MedicalSupplyItem[]>(
    async () => {
      const res = await healthcareService.fetchMedicalSupply();
      return Array.isArray(res) ? (res as MedicalSupplyItem[]) : [];
    },
    []
  );

  return (
    <ScreenScaffold title="Cấp phát vật tư y tế">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Chưa có lịch sử cấp vật tư y tế."
        onRetry={reload}
      >
        {data.map((m, idx) => (
          <View key={m.SoChungTu ?? m.MaVatTu ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{m.TenVatTu ?? 'Vật tư y tế'}</Text>
            <ListKeyValue label="Số chứng từ" value={m.SoChungTu ?? '—'} />
            <ListKeyValue label="Mã vật tư" value={m.MaVatTu ?? '—'} />
            <ListKeyValue label="Số lượng" value={String(m.SoLuong ?? 0)} />
            <ListKeyValue label="Ngày cấp" value={m.NgayCap ?? '—'} />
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
