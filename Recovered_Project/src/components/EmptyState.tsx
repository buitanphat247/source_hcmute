import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../utils';

interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps): React.ReactElement {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.neutral.textSecondary,
    textAlign: 'center',
  },
});

