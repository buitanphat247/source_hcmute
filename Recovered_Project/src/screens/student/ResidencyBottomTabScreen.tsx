import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface ResidencyResponse {
  resultKTX?: Array<Record<string, unknown>>;
  resultNgoaiTru?: Array<Record<string, unknown>>;
}

/**
 * Reconstructed 1:1 from Metro Module 2274 (ResidencyBottomTabScreen)
 */
export function ResidencyBottomTabScreen(): React.ReactElement {
  const [tab, setTab] = useState<'ktx' | 'ngoaitru'>('ktx');
  const { data, loading, error, reload } = useAsyncResource<ResidencyResponse>(
    async () => {
      const res = await studentService.fetchResidency();
      if (Array.isArray(res)) {
        return { resultNgoaiTru: res as Array<Record<string, unknown>> };
      }
      return (res ?? {}) as ResidencyResponse;
    },
    {}
  );

  const items = tab === 'ktx' ? data.resultKTX ?? [] : data.resultNgoaiTru ?? [];

  return (
    <ScreenScaffold title="Thông tin cư trú">
      <View style={styles.tabRow}>
        <Pressable style={[styles.tabBtn, tab === 'ktx' && styles.tabBtnActive]} onPress={() => setTab('ktx')}>
          <Text style={[styles.tabText, tab === 'ktx' && styles.tabTextActive]}>Nội trú (KTX)</Text>
        </Pressable>
        <Pressable
          style={[styles.tabBtn, tab === 'ngoaitru' && styles.tabBtnActive]}
          onPress={() => setTab('ngoaitru')}
        >
          <Text style={[styles.tabText, tab === 'ngoaitru' && styles.tabTextActive]}>Ngoại trú</Text>
        </Pressable>
      </View>

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage={tab === 'ktx' ? 'Không có thông tin nội trú KTX.' : 'Không có thông tin ngoại trú.'}
        onRetry={reload}
      >
        {items.map((row, idx) => (
          <View key={String(idx)} style={styles.card}>
            {Object.entries(row).map(([k, v]) => (
              <ListKeyValue key={k} label={k} value={v !== null && v !== undefined ? String(v) : '—'} />
            ))}
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  tabText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary },
  tabTextActive: { color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
});

