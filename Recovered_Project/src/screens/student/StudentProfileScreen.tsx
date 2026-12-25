import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { studentService } from '../../services';
import type { StudentInfoResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface SectionEntry {
  title: string;
  key: string;
  editable?: boolean;
  items: Array<{ key: string; label: string; value: string }>;
}

/**
 * Reconstructed 1:1 from Metro Module 2142 (StudentProfileScreen)
 */
export function StudentProfileScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [info, setInfo] = useState<StudentInfoResponse | null>(null);
  const [canUpdate, setCanUpdate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileRes, formRes] = await Promise.all([
        studentService.fetchStudentInformation(),
        studentService.fetchFormUpdateStudentInfo().catch(() => null),
      ]);
      const raw = profileRes as unknown as Record<string, unknown>;
      const sv = (raw?.sinhVien ?? raw) as StudentInfoResponse;
      setInfo(sv);
      setCanUpdate(Boolean((raw as { IsUpdate?: boolean })?.IsUpdate ?? formRes));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải hồ sơ sinh viên');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rawRecord = (info ?? {}) as unknown as Record<string, unknown>;
  const str = (key: string): string => {
    const val = rawRecord[key];
    return val !== null && val !== undefined && String(val).trim() !== '' ? String(val) : '—';
  };

  const sections: SectionEntry[] = [
    {
      key: 'personal',
      title: 'Thông tin cá nhân',
      items: [
        { key: 'StudentID', label: 'Mã sinh viên', value: str('StudentID') },
        { key: 'FullName', label: 'Họ và tên', value: str('FullName') },
        { key: 'BirthDay', label: 'Ngày sinh', value: str('BirthDay') },
        { key: 'Gender', label: 'Giới tính', value: str('Gender') },
        { key: 'CMND', label: 'CCCD / CMND', value: str('SoCMND') !== '—' ? str('SoCMND') : str('CMND') },
        { key: 'DanToc', label: 'Dân tộc', value: str('EthnicName') !== '—' ? str('EthnicName') : str('DanToc') },
        { key: 'TonGiao', label: 'Tôn giáo', value: str('ReligionName') !== '—' ? str('ReligionName') : str('TonGiao') },
      ],
    },
    {
      key: 'contact',
      title: 'Thông tin liên hệ',
      editable: true,
      items: [
        { key: 'Email', label: 'Email', value: str('Email') },
        { key: 'DiDong', label: 'Số điện thoại', value: str('DiDong') },
        { key: 'ContactAddress', label: 'Địa chỉ liên lạc', value: str('ContactAddress') },
        { key: 'PermanentResidence', label: 'Hộ khẩu thường trú', value: str('PermanentResidence') },
      ],
    },
    {
      key: 'academic',
      title: 'Thông tin khóa học',
      items: [
        { key: 'ClassStudentName', label: 'Lớp sinh viên', value: str('ClassStudentName') },
        { key: 'DepartmentName', label: 'Khoa', value: str('DepartmentName') },
        { key: 'MajorName', label: 'Ngành học', value: str('MajorName') },
        { key: 'AcademicYear', label: 'Niên khóa', value: str('AcademicYear') },
        { key: 'StudyStatusName', label: 'Tình trạng học tập', value: str('StudyStatusName') },
      ],
    },
  ];

  const handleEditContact = () => {
    navigation.navigate('SharedStack', {
      screen: 'EditProfileScreen',
      params: { userSectionInfor: ['Email', 'DiDong', 'ContactAddress'] },
    });
  };

  return (
    <ScreenScaffold title="Hồ sơ sinh viên">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={!info}
        emptyMessage="Không có thông tin hồ sơ sinh viên."
        onRetry={load}
      >
        <View style={styles.tabRow}>
          {sections.map((s, idx) => (
            <Pressable
              key={s.key}
              style={[styles.tabPill, activeTab === idx && styles.tabPillActive]}
              onPress={() => setActiveTab(idx)}
            >
              <Text style={[styles.tabText, activeTab === idx && styles.tabTextActive]}>{s.title}</Text>
            </Pressable>
          ))}
        </View>

        {sections.map((sec) => (
          <View key={sec.key} style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{sec.title}</Text>
              {sec.editable && canUpdate ? (
                <Pressable style={styles.editBtn} onPress={handleEditContact}>
                  <Text style={styles.editBtnText}>Chỉnh sửa</Text>
                </Pressable>
              ) : null}
            </View>
            {sec.items.map((item) => (
              <ListKeyValue key={item.key} label={item.label} value={item.value} />
            ))}
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tabPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  tabPillActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  tabText: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.neutral.textPrimary },
  tabTextActive: { color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900 },
  editBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: Colors.primary.p50,
  },
  editBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
});
