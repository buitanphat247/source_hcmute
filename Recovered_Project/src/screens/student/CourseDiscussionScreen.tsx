import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { lecturerService, studentService } from '../../services';
import { useAppSelector } from '../../store';
import { Colors, Fonts } from '../../utils';

interface DiscussionPost {
  ID?: string;
  NguoiGui?: string;
  TenNguoiGui?: string;
  NoiDung?: string;
  NgayGui?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2381 (CourseDiscussionScreen)
 */
export function CourseDiscussionScreen(): React.ReactElement {
  const route = useRoute<any>();
  const { userId, displayName: FullName, role: Role } = useAppSelector((s) => s.userState);
  const { scheduleStudyUnitId = '', curriculumName = 'Thảo luận học phần' } = (route.params ?? {}) as {
    scheduleStudyUnitId?: string;
    curriculumName?: string;
  };

  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!scheduleStudyUnitId) {
      setPosts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res =
        Role === 'GV'
          ? await lecturerService.fetchLecturerDataDiscussion(scheduleStudyUnitId)
          : await studentService.fetchStudentDataDiscussion(scheduleStudyUnitId);
      setPosts(Array.isArray(res) ? (res as DiscussionPost[]) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải nội dung thảo luận');
    } finally {
      setLoading(false);
    }
  }, [Role, scheduleStudyUnitId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !scheduleStudyUnitId) return;
    setSubmitting(true);
    try {
      const payload = {
        ScheduleID: scheduleStudyUnitId,
        NoiDung: text,
        NguoiGui: FullName || userId || 'User',
      };
      if (Role === 'GV') {
        await lecturerService.addLecturerDataDiscussion(payload);
      } else {
        await studentService.addStudentDataDiscussion(payload);
      }
      setDraft('');
      await load();
    } catch (err) {
      Alert.alert('Lỗi', err instanceof Error ? err.message : 'Gửi tin nhắn thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenScaffold title={curriculumName} subtitle={scheduleStudyUnitId || undefined}>
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={posts.length === 0}
        emptyMessage="Chưa có bài viết thảo luận nào."
        onRetry={load}
      >
        {posts.map((p, i) => (
          <View key={p.ID ?? String(i)} style={styles.card}>
            <Text style={styles.sender}>{p.TenNguoiGui ?? p.NguoiGui ?? 'Thành viên lớp'}</Text>
            <Text style={styles.post}>{p.NoiDung ?? ''}</Text>
            {p.NgayGui ? <Text style={styles.meta}>{p.NgayGui}</Text> : null}
          </View>
        ))}
      </AsyncStateView>

      <TextInput
        style={styles.input}
        value={draft}
        onChangeText={setDraft}
        placeholder="Nhập nội dung thảo luận..."
        placeholderTextColor={Colors.neutral.textSecondary}
      />
      <Pressable
        style={[styles.btn, submitting && styles.disabled]}
        disabled={submitting}
        onPress={() => void handleSend()}
      >
        <Text style={styles.btnText}>{submitting ? 'Đang gửi...' : 'Gửi thảo luận'}</Text>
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
  post: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.neutral.textPrimary },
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
