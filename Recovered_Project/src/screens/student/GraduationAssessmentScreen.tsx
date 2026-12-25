import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface GraduationAssessmentItem {
  MaChuanXet?: string;
  MaDot?: string;
  MaDotXet?: string;
  TenDot?: string;
  TenCTDT?: string;
  ThoiGianDangKy?: string;
  NgayXetTN?: string;
  KetQua?: boolean | string;
  GhiChu?: string;
}

/**
 * Reconstructed 1:1 from Metro Modules 2395 & 2396 (GraduationAssessmentScreen)
 */
export function GraduationAssessmentScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const { data, loading, error, reload } = useAsyncResource<GraduationAssessmentItem[]>(
    async () => {
      const res = await studentService.fetchGraduationAssessment();
      return Array.isArray(res) ? (res as GraduationAssessmentItem[]) : [];
    },
    []
  );

  return (
    <ScreenScaffold title="Xét tốt nghiệp">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={data.length === 0}
        emptyMessage="Chưa có dữ liệu xét tốt nghiệp."
        onRetry={reload}
      >
        {data.map((item, idx) => {
          const isPass = item.KetQua === true || String(item.KetQua).toLowerCase() === 'true';
          return (
            <Pressable
              key={`${item.MaChuanXet ?? ''}-${item.MaDot ?? idx}`}
              style={styles.card}
              onPress={() =>
                navigation.navigate('GraduationDiscussionScreen', {
                  MaChuanXet: item.MaChuanXet ?? '',
                  MaDotXet: item.MaDot ?? item.MaDotXet ?? '',
                  TenDot: item.TenDot ?? 'Phản hồi xét tốt nghiệp',
                })
              }
            >
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{item.TenDot ?? 'Đợt xét tốt nghiệp'}</Text>
                <Text style={[styles.badge, isPass ? styles.pass : styles.fail]}>
                  {isPass ? 'Đạt' : 'Chưa đạt'}
                </Text>
              </View>
              <ListKeyValue label="Chương trình ĐT" value={item.TenCTDT ?? '—'} />
              <ListKeyValue label="Thời gian ĐK" value={item.ThoiGianDangKy ?? '—'} />
              <ListKeyValue label="Ngày xét" value={item.NgayXetTN ?? '—'} />
              {item.GhiChu ? <Text style={styles.meta}>Ghi chú: {item.GhiChu}</Text> : null}
              <Text style={styles.link}>Chạm để trao đổi / phản hồi kết quả →</Text>
            </Pressable>
          );
        })}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900 },
  badge: { fontFamily: Fonts.bold, fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  pass: { backgroundColor: '#DCFCE7', color: '#166534' },
  fail: { backgroundColor: Colors.secondary.s50, color: Colors.secondary.s900 },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
  link: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900, marginTop: 4 },
});
