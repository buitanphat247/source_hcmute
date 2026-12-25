import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { EmptyState, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { studentService } from '../../services';
import type { InvoiceItem, StudentStackParamList } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2168 (InvoiceScreen)
 */
export function InvoiceScreen(): React.ReactElement {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<StudentStackParamList>>();
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    studentService
      .fetchInvoice()
      .then(setInvoices)
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      invoices.filter((inv) =>
        AppUtils.isQueryAppearsInCurrentData(searchText, `${inv.NoiDungThu} ${inv.SoHoaDon}`)
      ),
    [invoices, searchText]
  );

  const formatVnd = (amount: number) => `${amount.toLocaleString('vi-VN')} VND`;

  return (
    <ScreenScaffold title={t('invoice')} subtitle="Cổng e-bills.vn/pay/">
      <SearchBar
        value={searchText}
        placeholder="Tìm số hóa đơn, nội dung thu..."
        onChangeText={setSearchText}
      />
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : filtered.length === 0 ? (
        <EmptyState message="Không có hóa đơn học phí." />
      ) : (
        filtered.map((inv) => (
          <Pressable
            key={inv.SoHoaDon}
            style={styles.card}
            onPress={() => navigation.navigate('InvoiceDetailsScreen', { invoiceId: inv.SoHoaDon })}
          >
            <View style={styles.row}>
              <Text style={styles.title}>{inv.NoiDungThu}</Text>
              <Text style={[styles.badge, inv.status === 'paid' ? styles.badgePaid : styles.badgeUnpaid]}>
                {inv.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </Text>
            </View>
            <ListKeyValue label="Số hóa đơn" value={inv.SoHoaDon} />
            <ListKeyValue label="Học kỳ" value={inv.Year_Term ?? `${inv.YearStudy ?? '—'} • ${inv.TermID ?? '—'}`} />
            <ListKeyValue label="Số tiền" value={formatVnd(inv.amount)} />
            {inv.status === 'unpaid' ? (
              <Pressable
                style={styles.button}
                onPress={() => navigation.navigate('QRPaymentScreen', { invoiceId: inv.SoHoaDon })}
              >
                <Text style={styles.buttonText}>Thanh toán QR</Text>
              </Pressable>
            ) : null}
          </Pressable>
        ))
      )}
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
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    flex: 1,
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.neutral.textPrimary,
    paddingRight: 8,
  },
  badge: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgePaid: {
    backgroundColor: Colors.accent.c2,
    color: Colors.primary.p900,
  },
  badgeUnpaid: {
    backgroundColor: Colors.secondary.s50,
    color: Colors.secondary.s800,
  },
  button: {
    backgroundColor: Colors.primary.p900,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.neutral.white,
  },
});
