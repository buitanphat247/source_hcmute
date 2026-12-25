import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

const DEFAULT_EDITABLE_KEYS = ['DiDong', 'Email', 'ContactAddress', 'PermanentResidence'];

/**
 * Reconstructed 1:1 from Metro Module 2146 (EditProfileScreen)
 */
export function EditProfileScreen(): React.ReactElement {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { userSectionInfor } = (route.params ?? {}) as { userSectionInfor?: string[] };
  const keysToEdit = Array.isArray(userSectionInfor) && userSectionInfor.length > 0
    ? userSectionInfor
    : DEFAULT_EDITABLE_KEYS;

  const [baseData, setBaseData] = useState<Record<string, unknown>>({});
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadForm = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await studentService.fetchFormUpdateStudentInfo()) as Record<string, unknown> | null;
      const raw = res ?? {};
      setBaseData(raw);
      const initial: Record<string, string> = {};
      for (const k of keysToEdit) {
        const v = raw[k];
        initial[k] = v !== null && v !== undefined ? String(v) : '';
      }
      setFormValues(initial);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải biểu mẫu cập nhật');
    } finally {
      setLoading(false);
    }
  }, [keysToEdit]);

  useEffect(() => {
    void loadForm();
  }, [loadForm]);

  const handleSave = async () => {
    const emptyFields = keysToEdit.filter((k) => (formValues[k] ?? '').trim() === '');
    if (emptyFields.length > 0) {
      Alert.alert('Thông tin không hợp lệ', 'Vui lòng điền đầy đủ các trường bắt buộc.');
      return;
    }
    setSubmitting(true);
    try {
      await studentService.updateStudentInfo({
        ...baseData,
        ...formValues,
      });
      Alert.alert('Cập nhật thành công', 'Thông tin cá nhân đã được cập nhật.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Cập nhật thất bại', err instanceof Error ? err.message : 'Không thể lưu thay đổi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title="Cập nhật hồ sơ">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={false}
        emptyMessage=""
        onRetry={loadForm}
      >
        <View style={styles.card}>
          {keysToEdit.map((fieldKey) => (
            <View key={fieldKey} style={styles.fieldGroup}>
              <Text style={styles.label}>{fieldKey}</Text>
              <TextInput
                style={styles.input}
                value={formValues[fieldKey] ?? ''}
                onChangeText={(txt) =>
                  setFormValues((prev) => ({
                    ...prev,
                    [fieldKey]: txt,
                  }))
                }
                placeholder={`Nhập ${fieldKey}...`}
                placeholderTextColor={Colors.neutral.textSecondary}
              />
            </View>
          ))}
          <Pressable
            style={[styles.btn, submitting && styles.disabled]}
            disabled={submitting}
            onPress={() => void handleSave()}
          >
            <Text style={styles.btnText}>{submitting ? 'Đang lưu...' : 'Lưu thay đổi'}</Text>
          </Pressable>
        </View>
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
    gap: 10,
  },
  fieldGroup: { gap: 4 },
  label: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: Fonts.regular,
    color: Colors.neutral.textPrimary,
  },
  btn: { backgroundColor: Colors.primary.p900, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  disabled: { opacity: 0.6 },
  btnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
});
