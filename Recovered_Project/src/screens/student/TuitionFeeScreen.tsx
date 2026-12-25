import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface TuitionFeeRow {
  YearStudy?: string;
  TermID?: string;
  CurriculumName?: string;
  Credits?: number;
  FeeAmount?: number;
  PaidAmount?: number;
  DebtAmount?: number;
  ExemptionAmount?: number;
}

/**
 * Reconstructed 1:1 from Metro Module 2230 (TuitionFeeScreen)
 */
export function TuitionFeeScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const { data, loading, error, reload } = useAsyncResource<TuitionFeeRow[]>(
    async () => {
      const res = await studentService.fetchTuitionFee();
      return Array.isArray(res) ? (res as TuitionFeeRow[]) : [];
    },
    []
  );

  const totalDebt = data.reduce((acc, item) => acc + (item.DebtAmount ?? 0), 0);

  return (
    <ScreenScaffold title="Học phí" subtitle={`Công nợ hiện tại: ${totalDebt.toLocaleString('vi-VN')} VNĐ`}>
      <View style={styles.actions}>
        <Pressable style={styles.actionBtn} onPress={() => navigation.navigate('TuitionFeeExtensionScreen')}>
          <Text style={styles.actionText}>Gia hạn học phí</Text>
        </Pressable>
        <Pressable style={styles.actionBtnSecondary} onPress={() => navigation.navigate('TuitionPolicyScreen')}>
          <Text style={styles.actionTextSecondary}>Miễn giảm HP</Text>
        </Pressable>
        <Pressable style={styles.actionBtnSecondary} onPress={() => navigation.navigate('EBillScreen')}>
          <Text style={styles.actionTextSecondary}>Hóa đơn điện tử</Text>
        </Pressable>
      </View>

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Không có dữ liệu học phí."
        onRetry={reload}
      >
        {data.map((row, idx) => (
          <View key={`${row.YearStudy ?? ''}-${row.CurriculumName ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{row.CurriculumName ?? `Học kỳ ${row.TermID ?? ''} - ${row.YearStudy ?? ''}`}</Text>
            <ListKeyValue label="Năm / Học kỳ" value={`${row.YearStudy ?? '—'} • ${row.TermID ?? '—'}`} />
            <ListKeyValue label="Phải đóng" value={`${(row.FeeAmount ?? 0).toLocaleString('vi-VN')} VNĐ`} />
            <ListKeyValue label="Đã đóng" value={`${(row.PaidAmount ?? 0).toLocaleString('vi-VN')} VNĐ`} />
            <ListKeyValue label="Còn nợ" value={`${(row.DebtAmount ?? 0).toLocaleString('vi-VN')} VNĐ`} />
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  actionBtn: { backgroundColor: Colors.primary.p900, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  actionText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.white },
  actionBtnSecondary: {
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.primary.p900,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionTextSecondary: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.primary.p900, marginBottom: 4 },
});

