import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface TuitionPolicyItem {
  YearStudy?: string;
  TermID?: string;
  DoiTuong?: string;
  PhanTramMienGiam?: number;
  SoTienMienGiam?: number;
  SoQuyetDinh?: string;
  GhiChu?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2171 (TuitionPolicyScreen)
 */
export function TuitionPolicyScreen(): React.ReactElement {
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useAsyncResource<TuitionPolicyItem[]>(
    async () => {
      const res = await studentService.fetchTuitionPolicy();
      return Array.isArray(res) ? (res as TuitionPolicyItem[]) : [];
    },
    []
  );

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return data;
    return data.filter((item) =>
      AppUtils.removeDiacritics(
        `${item.DoiTuong ?? ''} ${item.SoQuyetDinh ?? ''} ${item.YearStudy ?? ''}`.toLowerCase()
      ).includes(q)
    );
  }, [data, search]);

  return (
    <ScreenScaffold title="Chính sách miễn giảm học phí">
      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm đối tượng hoặc số quyết định..." />
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Không có thông tin miễn giảm học phí."
        onRetry={reload}
      >
        {filtered.map((item, idx) => (
          <View key={`${item.YearStudy ?? ''}-${item.TermID ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{item.DoiTuong ?? 'Đối tượng miễn giảm'}</Text>
            <ListKeyValue label="Năm học / Học kỳ" value={`${item.YearStudy ?? '—'} • ${item.TermID ?? '—'}`} />
            <ListKeyValue label="Mức miễn giảm" value={`${item.PhanTramMienGiam ?? 0}%`} />
            {item.SoTienMienGiam !== undefined ? (
              <ListKeyValue
                label="Số tiền giảm"
                value={`${item.SoTienMienGiam.toLocaleString('vi-VN')} VNĐ`}
              />
            ) : null}
            <ListKeyValue label="Số quyết định" value={item.SoQuyetDinh ?? '—'} />
            {item.GhiChu ? <Text style={styles.note}>{item.GhiChu}</Text> : null}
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
  note: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary, marginTop: 4 },
});

