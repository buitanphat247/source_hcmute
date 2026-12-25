import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenScaffold } from '../../components';
import { forgotPassword } from '../../services';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed from Metro Module 2149 (ForgotPasswordScreen)
 * Verified endpoint: POST api/Authenticate/ResetPassword { p1, p2 }
 */
export function ForgotPasswordScreen(): React.ReactElement {
  const navigation = useNavigation();
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!userId.trim() || !email.trim()) {
      setError('Vui lòng nhập đầy đủ mã số và email.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await forgotPassword({ p1: userId.trim(), p2: email.trim() });
      Alert.alert('Khôi phục mật khẩu', 'Yêu cầu đặt lại mật khẩu đã được gửi.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi yêu cầu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScaffold title="Quên mật khẩu">
      <View style={styles.card}>
        <Text style={styles.label}>Mã sinh viên / Giảng viên</Text>
        <TextInput
          style={styles.input}
          value={userId}
          onChangeText={setUserId}
          placeholder="Nhập mã số..."
          placeholderTextColor={Colors.neutral.textSecondary}
        />
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          placeholder="Nhập email..."
          placeholderTextColor={Colors.neutral.textSecondary}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.actions}>
          <Pressable style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Hủy</Text>
          </Pressable>
          <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.submitText}>{loading ? 'Đang gửi...' : 'Gửi yêu cầu'}</Text>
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
