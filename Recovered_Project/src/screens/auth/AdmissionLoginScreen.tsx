import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenScaffold } from '../../components';
import { admissionService } from '../../services';
import { ReduxStore, login } from '../../store';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2150 (AdmissionLoginScreen)
 */
export function AdmissionLoginScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [applicantCode, setApplicantCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const code = applicantCode.trim();
    if (!code || !password) {
      Alert.alert('Thông báo', 'Vui lòng nhập mã hồ sơ và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      const res = await admissionService.loginWithCredentialsForAdmission(code, password);
      ReduxStore.dispatch(
        login({
          role: res.Role ?? 'CSV',
          displayName: res.FullName || code,
          userId: res.UserID || code,
          accessToken: res.Token,
          refreshToken: res.RefreshToken,
        })
      );
      navigation.navigate('AdmissionMenuScreen');
    } catch (err) {
      Alert.alert('Đăng nhập thất bại', err instanceof Error ? err.message : 'Không thể xác thực hồ sơ tuyển sinh.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScaffold title="Cổng thông tin tuyển sinh" subtitle="Đăng nhập hồ sơ tân sinh viên">
      <View style={styles.card}>
        <Text style={styles.label}>Mã hồ sơ / CCCD</Text>
        <TextInput
          style={styles.input}
          value={applicantCode}
          onChangeText={setApplicantCode}
          placeholder="Nhập mã hồ sơ..."
          placeholderTextColor={Colors.neutral.textSecondary}
          autoCapitalize="none"
        />
        <Text style={styles.label}>Mật khẩu</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Nhập mật khẩu..."
          placeholderTextColor={Colors.neutral.textSecondary}
          secureTextEntry
        />
        <Pressable
          style={[styles.btn, loading && styles.disabled]}
          disabled={loading}
          onPress={() => void handleLogin()}
        >
          <Text style={styles.btnText}>{loading ? 'Đang đăng nhập...' : 'Đăng nhập tuyển sinh'}</Text>
        </Pressable>
      </View>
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
  btn: { backgroundColor: Colors.primary.p900, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  disabled: { opacity: 0.6 },
  btnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
});
