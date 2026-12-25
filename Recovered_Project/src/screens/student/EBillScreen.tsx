import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { ScreenScaffold } from '../../components';
import { ENV } from '../../config';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2279 (EBillScreen) using react-native-webview.
 */
export function EBillScreen(): React.ReactElement {
  const url = `${ENV.EBILL_URL}${ENV.EBILL_CUSTOMER_ID}`;
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  return (
    <ScreenScaffold title="Hóa đơn điện tử (E-Bill)" subtitle={url}>
      <View style={styles.toolbar}>
        <Pressable style={styles.openBtn} onPress={() => void Linking.openURL(url)}>
          <Text style={styles.openBtnText}>Mở trên trình duyệt</Text>
        </Pressable>
      </View>

      {loadFailed ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Không thể tải trang hóa đơn điện tử trong ứng dụng.</Text>
          <Pressable style={styles.openBtn} onPress={() => setLoadFailed(false)}>
            <Text style={styles.openBtnText}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.webContainer}>
          <WebView
            source={{ uri: url }}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setLoadFailed(true);
            }}
            style={styles.webview}
          />
          {loading ? (
            <View style={styles.loaderOverlay}>
              <ActivityIndicator size="large" color={Colors.primary.p900} />
            </View>
          ) : null}
        </View>
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', justifyContent: 'flex-end' },
  openBtn: { backgroundColor: Colors.primary.p900, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  openBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.neutral.white },
  webContainer: { height: 520, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: Colors.neutral.border },
  webview: { flex: 1 },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    backgroundColor: Colors.secondary.s50,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.secondary.s900, textAlign: 'center' },
});
