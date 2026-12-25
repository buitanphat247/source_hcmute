import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Fonts } from '../utils';

interface SearchBarProps {
  value: string;
  placeholder?: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
}

export function SearchBar({
  value,
  placeholder = 'Tìm kiếm...',
  onChangeText,
  onClear,
}: SearchBarProps): React.ReactElement {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        placeholder={placeholder}
        placeholderTextColor={Colors.neutral.textSecondary}
        onChangeText={onChangeText}
      />
      {value.length > 0 ? (
        <Pressable
          style={styles.clearBtn}
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
        >
          <Text style={styles.clearText}>Xóa</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.neutral.textPrimary,
    paddingVertical: 10,
  },
  clearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.primary.p900,
  },
});

