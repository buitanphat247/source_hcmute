import React, { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { ScreenScaffold } from '../../components';
import { ENV } from '../../config';
import { admissionService } from '../../services';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2492 (AdmissionScreen) + Module 2050
 */
export function AdmissionScreen(): React.ReactElement {
  const [loadingWeb, setLoadingWeb] = useState(true);
  const [webError, setWebError] = useState(false);

  const handleDownloadForm = async (type: 'info' | 'profile') => {
    try {
      if (type === 'info') {
        await admissionService.fetchPhieuThongTinSinhVien();
      } else {
        await admissionService.fetchPhieuLyLichSinhVien();
      }
      Alert.alert('Thành công', 'Đã tải biểu mẫu thông tin tuyển sinh.');
    } catch {
      Alert.alert('Thông báo', 'Vui lòng điền thông tin sinh viên trước khi in phiếu!');
    }
  };

  return (
    <ScreenScaffold title="Cổng thông tin tuyển sinh" subtitle={ENV.ADMISSION_PAGE_URL}>
      <View style={styles.actions}>
        <Pressable style={styles.btn} onPress={() => void handleDownloadForm('info')}>
          <Text style={styles.btnText}>Phiếu thông tin SV</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={() => void handleDownloadForm('profile')}>
          <Text style={styles.btnText}>Phiếu lý lịch SV</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={() => void Linking.openURL(ENV.ADMISSION_PAGE_URL)}>
          <Text style={styles.btnText}>Mở trình duyệt</Text>
        </Pressable>
      </View>

      {webError ? (
        <View style={styles.card}>
          <Text style={styles.title}>Không thể tải cổng tuyển sinh</Text>
          <Pressable style={styles.btn} onPress={() => setWebError(false)}>
            <Text style={styles.btnText}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.webBox}>
          <WebView
            source={{ uri: ENV.ADMISSION_PAGE_URL }}
            onLoadStart={() => setLoadingWeb(true)}
            onLoadEnd={() => setLoadingWeb(false)}
            onError={() => {
              setLoadingWeb(false);
              setWebError(true);
            }}
            style={styles.webview}
          />
          {loadingWeb ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={Colors.primary.p900} />
            </View>
          ) : null}
        </View>
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, backgroundColor: Colors.primary.p900, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  btnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.white },
  webBox: { height: 480, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: Colors.neutral.border },
  webview: { flex: 1 },
  loader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { backgroundColor: Colors.neutral.white, borderRadius: 12, padding: 16, gap: 10, alignItems: 'center' },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.secondary.s800 },
});
