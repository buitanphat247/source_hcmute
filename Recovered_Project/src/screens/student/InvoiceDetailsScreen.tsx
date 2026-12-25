import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import type { InvoiceItem } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2167 (InvoiceDetailsScreen)
 */
export function InvoiceDetailsScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { invoiceId } = (route.params ?? {}) as { invoiceId?: string };

  const { data, loading, error, reload } = useAsyncResource<InvoiceItem | null>(
    async () => {
      const list = await studentService.fetchInvoice();
      if (!Array.isArray(list) || list.length === 0) return null;
      return list.find((item) => item.OrderID === invoiceId) ?? list[0];
    },
    null,
    [invoiceId]
  );

  return (
    <ScreenScaffold title="Chi tiết phiếu thu / công nợ" subtitle={data?.OrderID ?? invoiceId}>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={!data}
        emptyMessage="Không tìm thấy thông tin hóa đơn."
        onRetry={reload}
      >
        <View style={styles.card}>
          <Text style={styles.title}>{data?.Description ?? `Phiếu thu ${data?.OrderID ?? ''}`}</Text>
          <ListKeyValue label="Mã hóa đơn" value={data?.OrderID ?? '—'} />
          <ListKeyValue label="Năm / Học kỳ" value={`${data?.YearStudy ?? '—'} • ${data?.TermID ?? '—'}`} />
          <ListKeyValue label="Số tiền" value={`${(data?.Amount ?? 0).toLocaleString('vi-VN')} VNĐ`} />
          <ListKeyValue label="Ngày thanh toán" value={data?.PaymentDate ?? 'Chưa thanh toán'} />
          <ListKeyValue label="Trạng thái" value={data?.Status ?? '—'} />
        </View>

        <Pressable
          style={styles.payBtn}
          onPress={() => navigation.navigate('QRPaymentScreen', { invoiceId: data?.OrderID })}
        >
          <Text style={styles.payBtnText}>Thanh toán QR</Text>
        </Pressable>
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
    gap: 6,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.primary.p900, marginBottom: 4 },
  payBtn: { backgroundColor: Colors.primary.p900, borderRadius: 8, padding: 12, alignItems: 'center' },
  payBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
});
