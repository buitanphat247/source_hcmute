import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenScaffold } from '../../components';
import { changePassword } from '../../services';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2148 (ChangePasswordScreen)
 * Verified endpoint: POST api/Authenticate/ChangePassword { p2, p3 }
 */
export function ChangePasswordScreen(): React.ReactElement {
  const navigation = useNavigation();
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!currentPwd || !newPwd || newPwd !== confirmPwd) {
      setError('Mật khẩu mới không khớp hoặc còn trống.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await changePassword({ p2: currentPwd, p3: newPwd });
      Alert.alert('Đổi mật khẩu', 'Đã gửi yêu cầu đổi mật khẩu thành công.', [
        { text: 'Đóng', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đổi mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScaffold title="Đổi mật khẩu">
      <View style={styles.card}>
        <Text style={styles.label}>Mật khẩu hiện tại</Text>
        <TextInput style={styles.input} secureTextEntry value={currentPwd} onChangeText={setCurrentPwd} />
        <Text style={styles.label}>Mật khẩu mới</Text>
        <TextInput style={styles.input} secureTextEntry value={newPwd} onChangeText={setNewPwd} />
        <Text style={styles.label}>Xác nhận mật khẩu mới</Text>
        <TextInput style={styles.input} secureTextEntry value={confirmPwd} onChangeText={setConfirmPwd} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.actions}>
          <Pressable style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Hủy</Text>
          </Pressable>
          <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.submitText}>{loading ? 'Đang xử lý...' : 'Cập nhật'}</Text>
          </Pressable>
        </View>
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.neutral.white, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: Colors.neutral.border, gap: 10 },
  label: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary },
  input: { borderWidth: 1, borderColor: Colors.neutral.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontFamily: Fonts.regular, color: Colors.neutral.textPrimary },
  error: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.secondary.s700 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: Colors.neutral.border, alignItems: 'center' },
  cancelText: { fontFamily: Fonts.semiBold, color: Colors.neutral.textSecondary },
  submitBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, backgroundColor: Colors.primary.p900, alignItems: 'center' },
  submitText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
});
