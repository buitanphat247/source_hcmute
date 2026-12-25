import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { useAsyncResource } from '../../hooks';
import { healthcareService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface UnderlyingConditionItem {
  LoaiBenh?: string;
  TinhTrangBenh?: string;
  HuongDieuTri?: string;
  ThongTinLienLacKhanCap?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2284 (UnderlyingConditionScreen)
 */
export function UnderlyingConditionScreen(): React.ReactElement {
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useAsyncResource<UnderlyingConditionItem[]>(
    async () => {
      const res = await healthcareService.fetchUnderlyingCondition();
      return Array.isArray(res) ? (res as UnderlyingConditionItem[]) : [];
    },
    []
  );

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return data;
    return data.filter((item) =>
      AppUtils.removeDiacritics(
        `${item.LoaiBenh ?? ''} ${item.TinhTrangBenh ?? ''} ${item.HuongDieuTri ?? ''}`.toLowerCase()
      ).includes(q)
    );
  }, [data, search]);

  return (
    <ScreenScaffold title="Bệnh nền & tiền sử bệnh">
      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm loại bệnh, tình trạng..." />
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Không có thông tin bệnh nền."
        onRetry={reload}
      >
        {filtered.map((item, idx) => (
          <View key={item.LoaiBenh ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.LoaiBenh ?? 'Thông tin bệnh nền'}</Text>
            <ListKeyValue label="Tình trạng" value={item.TinhTrangBenh ?? '—'} />
            <ListKeyValue label="Hướng điều trị" value={item.HuongDieuTri ?? '—'} />
            <ListKeyValue label="Liên hệ khẩn cấp" value={item.ThongTinLienLacKhanCap ?? '—'} />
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

