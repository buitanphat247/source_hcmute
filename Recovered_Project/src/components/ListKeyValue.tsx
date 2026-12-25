import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../utils';

interface ListKeyValueProps {
  label: string;
  value: string | number;
}

/**
 * Reconstructed from InvoiceScreen / ExaminationScreen / ClassStudentsScreen (ListKeyValue / KVInfoItem)
 */
export function ListKeyValue({ label, value }: ListKeyValueProps): React.ReactElement {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{String(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 8,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.neutral.textSecondary,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.neutral.textPrimary,
  },
});

