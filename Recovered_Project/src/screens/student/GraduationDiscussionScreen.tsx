import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface FeedbackMessage {
  ID?: string;
  NguoiGui?: string;
  TenNguoiGui?: string;
  Message?: string;
  NoiDung?: string;
  NgayGui?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2398 (GraduationDiscussionScreen)
 * Uses exact verified DTO:
 * - GET /api/student/GetThongTinPhanHoiXetTotNghiep?MaChuanXet=...&MaDot=...
 * - POST /api/student/CapNhatThongTinPhanHoiXetTotNghiep { p1: '0', p2: MaChuanXet, p3: MaDot, p4: message }
 */
export function GraduationDiscussionScreen(): React.ReactElement {
  const route = useRoute<any>();
  const { MaChuanXet = '', MaDotXet = '', TenDot = 'Phản hồi xét tốt nghiệp' } = (route.params ?? {}) as {
    MaChuanXet?: string;
    MaDotXet?: string;
    TenDot?: string;
  };

  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentService.fetchGraduationDiscussion({
        MaChuanXet,
        MaDot: MaDotXet,
      });
      setMessages(Array.isArray(res) ? (res as FeedbackMessage[]) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải phản hồi xét tốt nghiệp');
    } finally {
      setLoading(false);
    }
  }, [MaChuanXet, MaDotXet]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    setSubmitting(true);
    try {
      await studentService.submitGraduationDiscussion({
        p1: '0',
        p2: MaChuanXet,
        p3: MaDotXet,
        p4: text,
      });
      setDraft('');
      await load();
    } catch (err) {
      Alert.alert('Lỗi', err instanceof Error ? err.message : 'Gửi phản hồi thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title="Phản hồi xét tốt nghiệp" subtitle={TenDot}>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={messages.length === 0}
        emptyMessage="Chưa có phản hồi xét tốt nghiệp."
        onRetry={load}
      >
        {messages.map((m, idx) => (
          <View key={m.ID ?? String(idx)} style={styles.card}>
            <Text style={styles.sender}>{m.TenNguoiGui ?? m.NguoiGui ?? 'Hệ thống'}</Text>
            <Text style={styles.note}>{m.NoiDung ?? m.Message ?? ''}</Text>
            {m.NgayGui ? <Text style={styles.meta}>{m.NgayGui}</Text> : null}
          </View>
        ))}
      </AsyncStateView>

      <TextInput
        style={styles.input}
        value={draft}
        onChangeText={setDraft}
        placeholder="Nhập nội dung trao đổi xét tốt nghiệp..."
        placeholderTextColor={Colors.neutral.textSecondary}
      />
      <Pressable
        style={[styles.btn, submitting && styles.disabled]}
        disabled={submitting}
        onPress={() => void handleSend()}
      >
        <Text style={styles.btnText}>{submitting ? 'Đang gửi...' : 'Gửi phản hồi'}</Text>
      </Pressable>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  sender: { fontFamily: Fonts.bold, fontSize: 13, color: Colors.primary.p900 },
  note: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.neutral.textPrimary },
  meta: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.neutral.textSecondary },
  input: {
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: 8,
    padding: 12,
    fontFamily: Fonts.regular,
  },
  btn: { backgroundColor: Colors.primary.p900, padding: 12, borderRadius: 8, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  btnText: { fontFamily: Fonts.semiBold, color: Colors.neutral.white },
});
