import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { authenticateCourseRegistration, courseRegistrationService, getRefreshToken } from '../../services';
import type { CourseRegistrationUnitItem } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

interface StudyProgramReg {
  StudyProgramID: string;
  StudyProgramName: string;
}

interface StudyTypeReg {
  StudyTypeID?: string;
  RegistrationTypeID?: string;
  LoaiHinh?: string;
}

interface QuotaConfig {
  TurnID?: string;
  YearStudy?: string;
  TermID?: string;
  MinCredits?: number;
  MaxCredits?: number;
}

interface CourseItem extends CourseRegistrationUnitItem {
  CurriculumName?: string;
  Credits?: number;
}

/**
 * Reconstructed 1:1 from Metro Module 2181 (CourseRegistrationScreen) + Modules 2183, 2184, 2186
 */
export function CourseRegistrationScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [tab, setTab] = useState<'register' | 'result'>('register');
  const [search, setSearch] = useState('');

  const [programs, setPrograms] = useState<StudyProgramReg[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<StudyProgramReg | null>(null);
  const [studyTypes, setStudyTypes] = useState<StudyTypeReg[]>([]);
  const [selectedType, setSelectedType] = useState<StudyTypeReg | null>(null);
  const [quota, setQuota] = useState<QuotaConfig | null>(null);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [registered, setRegistered] = useState<CourseItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPortalData = useCallback(async (programId?: string, typeId?: string) => {
    setLoading(true);
    setError(null);
    try {
      const refresh = await getRefreshToken();
      if (refresh) {
        await authenticateCourseRegistration(refresh);
      }

      const [spRes, stRes] = await Promise.all([
        courseRegistrationService.fetchStudyPrograms(),
        courseRegistrationService.fetchStudyTypes(),
      ]);
      const spList = Array.isArray(spRes) ? (spRes as StudyProgramReg[]) : [];
      const stList = Array.isArray(stRes) ? (stRes as StudyTypeReg[]) : [];
      setPrograms(spList);
      setStudyTypes(stList);

      const targetSp = programId ? spList.find((x) => x.StudyProgramID === programId) ?? spList[0] : spList[0];
      const targetSt =
        typeId
          ? stList.find((x) => (x.RegistrationTypeID ?? x.StudyTypeID) === typeId) ?? stList[0]
          : stList[0];
      if (targetSp) setSelectedProgram(targetSp);
      if (targetSt) setSelectedType(targetSt);

      if (targetSp) {
        const cfg = (await courseRegistrationService.fetchConfig(targetSp.StudyProgramID)) as QuotaConfig;
        setQuota(cfg);
        const regTypeId = targetSt?.RegistrationTypeID ?? targetSt?.StudyTypeID ?? '';
        const [allowList, regList] = await Promise.all([
          courseRegistrationService.fetchCourses({
            ReqParam1: targetSp.StudyProgramID,
            ReqParam2: regTypeId,
            ReqParam3: cfg?.YearStudy ?? '',
            ReqParam4: cfg?.TermID ?? '',
            ReqParam5: '',
          }),
          courseRegistrationService.fetchRegistrationResult({
            ReqParam1: targetSp.StudyProgramID,
            ReqParam2: regTypeId,
          }),
        ]);
        setCourses(Array.isArray(allowList) ? (allowList as CourseItem[]) : []);
        setRegistered(Array.isArray(regList) ? (regList as CourseItem[]) : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Phiên đăng ký học phần chưa sẵn sàng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortalData();
  }, [loadPortalData]);

  const handleUnregister = (item: CourseItem) => {
    if (!selectedProgram || !quota?.TurnID) return;
    Alert.alert('Hủy đăng ký', `Bạn có muốn hủy đăng ký lớp ${item.CurriculumName ?? ''}?`, [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Hủy đăng ký',
        style: 'destructive',
        onPress: () => {
          void courseRegistrationService
            .unregisterCourseClass(quota.TurnID ?? '', selectedProgram.StudyProgramID, [item])
            .then(() => loadPortalData(selectedProgram.StudyProgramID, selectedType?.RegistrationTypeID))
            .catch(() => Alert.alert('Lỗi', 'Không thể hủy đăng ký học phần.'));
        },
      },
    ]);
  };

  const activeList = tab === 'register' ? courses : registered;
  const filtered = activeList.filter((c) => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return true;
    return AppUtils.removeDiacritics(`${c.CurriculumID ?? ''} ${c.CurriculumName ?? ''}`.toLowerCase()).includes(q);
  });

  return (
    <ScreenScaffold
      title="Đăng ký học phần"
      subtitle={selectedProgram ? `${selectedProgram.StudyProgramName} (${quota?.MinCredits ?? 0}-${quota?.MaxCredits ?? 0} TC)` : undefined}
    >
      <View style={styles.tabRow}>
        <Pressable style={[styles.tabBtn, tab === 'register' && styles.tabBtnActive]} onPress={() => setTab('register')}>
          <Text style={[styles.tabText, tab === 'register' && styles.tabTextActive]}>Đăng ký ({courses.length})</Text>
        </Pressable>
        <Pressable style={[styles.tabBtn, tab === 'result' && styles.tabBtnActive]} onPress={() => setTab('result')}>
          <Text style={[styles.tabText, tab === 'result' && styles.tabTextActive]}>Kết quả ({registered.length})</Text>
        </Pressable>
        <Pressable
          style={styles.tabBtn}
          onPress={() => navigation.navigate('CourseRegistrationHistoryScreen')}
        >
          <Text style={styles.tabText}>Lịch sử</Text>
        </Pressable>
      </View>

      {programs.length > 1 || studyTypes.length > 1 ? (
        <View style={styles.filterRow}>
          {programs.map((sp) => (
            <Pressable
              key={sp.StudyProgramID}
              style={[styles.chip, selectedProgram?.StudyProgramID === sp.StudyProgramID && styles.chipActive]}
              onPress={() => void loadPortalData(sp.StudyProgramID, selectedType?.RegistrationTypeID)}
            >
              <Text style={[styles.chipText, selectedProgram?.StudyProgramID === sp.StudyProgramID && styles.chipTextActive]}>
                {sp.StudyProgramName}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm tên hoặc mã học phần..." />

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage={tab === 'register' ? 'Chưa có học phần mở đăng ký.' : 'Chưa có học phần đã đăng ký.'}
        onRetry={() => loadPortalData(selectedProgram?.StudyProgramID, selectedType?.RegistrationTypeID)}
      >
        {filtered.map((item, idx) => (
          <View key={item.ScheduleStudyUnitID ?? item.StudyUnitID ?? String(idx)} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName ?? 'Học phần'}</Text>
            <ListKeyValue label="Mã HP / LHP" value={item.CurriculumID ?? item.ScheduleStudyUnitAlias ?? '—'} />
            <ListKeyValue label="Số tín chỉ" value={String(item.Credits ?? '—')} />
            {tab === 'register' ? (
              <Pressable
                style={styles.actionBtn}
                onPress={() =>
                  navigation.navigate('CourseClassRegistrationScreen', {
                    studyProgramId: selectedProgram?.StudyProgramID ?? '',
                    registrationTypeId: selectedType?.RegistrationTypeID ?? selectedType?.StudyTypeID ?? '',
                    turnId: quota?.TurnID ?? '',
                    selectedCourse: item,
                  })
                }
              >
                <Text style={styles.actionBtnText}>Chọn lớp học phần</Text>
              </Pressable>
            ) : (
              <View style={styles.resultActions}>
                <Pressable
                  style={styles.changeBtn}
                  onPress={() =>
                    navigation.navigate('CourseClassRegistrationScreen', {
                      studyProgramId: selectedProgram?.StudyProgramID ?? '',
                      registrationTypeId: selectedType?.RegistrationTypeID ?? selectedType?.StudyTypeID ?? '',
                      turnId: quota?.TurnID ?? '',
                      isTransfer: true,
                      selectedCourse: item,
                    })
                  }
                >
                  <Text style={styles.changeBtnText}>Chuyển nhóm</Text>
                </Pressable>
                <Pressable style={styles.deleteBtn} onPress={() => handleUnregister(item)}>
                  <Text style={styles.deleteBtnText}>Hủy ĐK</Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  tabText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary },
  tabTextActive: { color: Colors.neutral.white },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  chipActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  chipText: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textPrimary },
  chipTextActive: { color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900 },
  actionBtn: { backgroundColor: Colors.primary.p900, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  actionBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.white },
  resultActions: { flexDirection: 'row', gap: 8 },
  changeBtn: {
    flex: 1,
    backgroundColor: Colors.primary.p50,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  changeBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
  deleteBtn: {
    flex: 1,
    backgroundColor: Colors.secondary.s50,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  deleteBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.secondary.s900 },
});
