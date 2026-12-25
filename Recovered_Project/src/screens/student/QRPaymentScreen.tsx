import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { ENV } from '../../config';
import { useAsyncResource } from '../../hooks';
import { admissionService, studentService } from '../../services';
import type { QRCodeItem, StudentStackParamList } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2493 (QRPaymentScreen)
 */
export function QRPaymentScreen(): React.ReactElement {
  const route = useRoute<RouteProp<StudentStackParamList, 'QRPaymentScreen'>>();
  const { data, loading, error, reload } = useAsyncResource<QRCodeItem[]>(
    async () => {
      try {
        const res = await admissionService.getAdmissionPaymentQRs();
        if (Array.isArray(res) && res.length > 0) return res;
      } catch {
        // Student flow maps invoice order detail if not admission context
      }
      const invoices = await studentService.fetchInvoice();
      if (!Array.isArray(invoices)) return [];
      const target = route.params?.invoiceId
        ? invoices.filter((i) => (i.OrderID ?? i.SoHoaDon) === route.params?.invoiceId)
        : invoices;
      return target.map((inv, idx) => {
        const orderId = inv.OrderID ?? inv.SoHoaDon ?? String(idx);
        const amount = inv.Amount ?? inv.amount ?? 0;
        return {
          id: orderId,
          amount,
          description: inv.Description ?? inv.NoiDungThu ?? `Thanh toán học phí ${orderId}`,
          qrPayload: `VIETQR|${orderId}|${amount}`,
        };
      });
    },
    [],
    [route.params?.invoiceId]
  );

  return (
    <ScreenScaffold title="Thanh toán QR" subtitle={route.params?.invoiceId ?? 'Thanh toán trực tuyến'}>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Không có mã QR thanh toán."
        onRetry={reload}
      >
        {data.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.description}>{item.description}</Text>
            <Text style={styles.amountText}>{item.amount.toLocaleString('vi-VN')} VNĐ</Text>
            <View style={styles.qrBox}>
              <Text style={styles.qrPayload}>{item.qrPayload}</Text>
            </View>
            <ListKeyValue label="Mã giao dịch" value={item.id} />
            <Pressable
              style={styles.downloadButton}
              onPress={() => void Linking.openURL(`${ENV.EBILL_URL}${ENV.EBILL_CUSTOMER_ID}`)}
            >
              <Text style={styles.buttonText}>Mở cổng thanh toán</Text>
            </Pressable>
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
  description: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.neutral.textPrimary,
    textAlign: 'center',
  },
  amountText: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.primary.p900,
    textAlign: 'center',
    marginVertical: 4,
  },
  qrBox: {
    alignSelf: 'center',
    width: 180,
    height: 140,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary.p300,
    backgroundColor: Colors.primary.p50,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    marginVertical: 8,
  },
  qrPayload: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.primary.p900,
    textAlign: 'center',
  },
  downloadButton: {
    backgroundColor: Colors.primary.p900,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.white },
});
