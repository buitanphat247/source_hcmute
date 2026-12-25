import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { EmptyState, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface DecisionItem {
  DecisionNumber?: string;
  DecisionName?: string;
  SignDate?: string;
  FullText?: string;
}

/**
 * Reconstructed from Metro Module 2222 (AcademicDecisionScreen)
 */
export function AcademicDecisionScreen(): React.ReactElement {
  const [decisions, setDecisions] = useState<DecisionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService
      .fetchAcademicDecision()
      .then((res) => setDecisions(Array.isArray(res) ? (res as DecisionItem[]) : []))
      .catch(() => setDecisions([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenScaffold title="Quyết định học vụ">
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : decisions.length === 0 ? (
        <EmptyState message="Chưa có quyết định học vụ." />
      ) : (
        decisions.map((d, idx) => (
          <View key={d.DecisionNumber ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{d.DecisionName ?? 'Quyết định học vụ'}</Text>
            <Text style={styles.meta}>
              Số QĐ: {d.DecisionNumber ?? '—'} • Ngày ký: {d.SignDate ?? '—'}
            </Text>
            {d.FullText ? <Text style={styles.body}>{d.FullText}</Text> : null}
          </View>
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
    gap: 4,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.neutral.textPrimary },
  meta: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.primary.p800 },
  body: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary, marginTop: 4 },
});
