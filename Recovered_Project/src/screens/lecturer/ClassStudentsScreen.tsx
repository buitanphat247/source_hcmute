import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { lecturerService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface ClassStudentRow {
  StudentID: string;
  FullName?: string;
  GPA?: number | string;
  BehaviorScore?: number | string;
  Email?: string;
}

type AdvisorTab = 'students' | 'stats' | 'behavior' | 'training';

/**
 * Reconstructed 1:1 from Metro Modules 2260 & 2264 (ClassStudentsScreen & AdvisingBottomTabScreen)
 */
export function ClassStudentsScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { classId = '', className = 'Danh sách sinh viên', yearStudy = '', termId = '' } =
    (route.params ?? {}) as {
      classId?: string;
      className?: string;
      yearStudy?: string;
      termId?: string;
    };

  const [tab, setTab] = useState<AdvisorTab>('students');
  const [students, setStudents] = useState<ClassStudentRow[]>([]);
  const [statsRows, setStatsRows] = useState<Array<Record<string, unknown>>>([]);
  const [behaviorRows, setBehaviorRows] = useState<Array<Record<string, unknown>>>([]);
  const [trainingRows, setTrainingRows] = useState<Array<Record<string, unknown>>>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = { YearStudy: yearStudy, TermId: termId, Id: classId };
      const [studRes, statsRes, behRes, trainRes] = await Promise.all([
        lecturerService.fetchClassStudents(payload),
        lecturerService.fetchAcademicStatsByAdvisingClass(payload).catch(() => []),
        lecturerService.fetchExtracurricularTrainingByAdvisingClass(payload).catch(() => []),
        lecturerService.fetchAcademicRecordByAdvisingClass(payload).catch(() => []),
      ]);
      setStudents(Array.isArray(studRes) ? (studRes as ClassStudentRow[]) : []);
      setStatsRows(Array.isArray(statsRes) ? (statsRes as Array<Record<string, unknown>>) : []);
      setBehaviorRows(Array.isArray(behRes) ? (behRes as Array<Record<string, unknown>>) : []);
      setTrainingRows(Array.isArray(trainRes) ? (trainRes as Array<Record<string, unknown>>) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách sinh viên lớp cố vấn');
    } finally {
      setLoading(false);
    }
  }, [classId, termId, yearStudy]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleInspectStudent = async (s: ClassStudentRow) => {
    try {
      const [infoRes, ytRes, spRes] = await Promise.all([
        lecturerService.fetchStudentInfoByAdvisor({ p1: s.StudentID }).catch(() => null),
        lecturerService.getAdvisorStudentYearAndTerm({ p1: s.StudentID }).catch(() => []),
        lecturerService.fetchInstructorStudyProgramsForStudent({ p1: s.StudentID }).catch(() => []),
      ]);
      const spId =
        Array.isArray(spRes) && spRes[0]
          ? String((spRes[0] as { StudyProgramID?: string }).StudyProgramID ?? '')
          : 'DEFAULT';
      const marksRes = await lecturerService
        .fetchStudentAcademicRecordByAdvisor({
          p1: s.StudentID,
          p2: spId || 'DEFAULT',
          p3: 'ALL',
          p4: 'ALL',
        })
        .catch(() => []);
      const ytCount = Array.isArray(ytRes) ? ytRes.length : 0;
      const markCount = Array.isArray(marksRes) ? marksRes.length : 0;
      const email = (infoRes as { Email?: string } | null)?.Email ?? s.Email ?? '—';
      Alert.alert(
        s.FullName ?? s.StudentID,
        `Email: ${email}\nHọc kỳ theo dõi: ${ytCount}\nSố môn đã có điểm: ${markCount}`
      );
    } catch {
      Alert.alert('Thông báo', 'Không thể tải hồ sơ học tập sinh viên.');
    }
  };

  const filtered = students.filter((s) => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return true;
    return AppUtils.removeDiacritics(`${s.StudentID} ${s.FullName ?? ''}`.toLowerCase()).includes(q);
  });

  const activeSummaryRows =
    tab === 'stats' ? statsRows : tab === 'behavior' ? behaviorRows : trainingRows;

  return (
    <ScreenScaffold title={className} subtitle={`${yearStudy || '—'} • ${termId || '—'}`}>
      <View style={styles.tabRow}>
        {(
          [
            ['students', 'Sinh viên'],
            ['stats', 'Thống kê'],
            ['behavior', 'Rèn luyện'],
            ['training', 'KQ Học tập'],
          ] as const
        ).map(([k, label]) => (
          <Pressable
            key={k}
            style={[styles.tabBtn, tab === k && styles.tabBtnActive]}
            onPress={() => setTab(k)}
          >
            <Text style={[styles.tabText, tab === k && styles.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'students' ? (
        <>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm MSSV hoặc họ tên..." />
          <AsyncStateView
            loading={loading}
            error={error}
            isEmpty={filtered.length === 0}
            emptyMessage="Không có sinh viên trong lớp cố vấn."
            onRetry={load}
          >
            {filtered.map((s) => (
              <View key={s.StudentID} style={styles.card}>
                <Text style={styles.title}>{s.FullName ?? s.StudentID}</Text>
                <ListKeyValue label="MSSV" value={s.StudentID} />
                {s.GPA !== undefined ? <ListKeyValue label="GPA" value={String(s.GPA)} /> : null}
                {s.BehaviorScore !== undefined ? (
                  <ListKeyValue label="Điểm rèn luyện" value={String(s.BehaviorScore)} />
                ) : null}
                <View style={styles.btnRow}>
                  <Pressable
                    style={styles.scheduleBtn}
                    onPress={() =>
                      navigation.navigate('StudentScheduleScreen', {
                        classStudent: {
                          studentID: s.StudentID,
                          studentName: s.FullName,
                          year: yearStudy,
                          termID: termId,
                        },
                      })
                    }
                  >
                    <Text style={styles.scheduleBtnText}>Thời khóa biểu SV →</Text>
                  </Pressable>
                  <Pressable style={styles.scheduleBtn} onPress={() => void handleInspectStudent(s)}>
                    <Text style={styles.scheduleBtnText}>Hồ sơ & Điểm →</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </AsyncStateView>
        </>
      ) : (
        <AsyncStateView
          loading={loading}
          error={error}
          isEmpty={activeSummaryRows.length === 0}
          emptyMessage="Chưa có dữ liệu tổng hợp cho mục này."
          onRetry={load}
        >
          {activeSummaryRows.map((row, idx) => (
            <View key={String(idx)} style={styles.card}>
              {Object.entries(row)
                .slice(0, 6)
                .map(([k, v]) => (
                  <ListKeyValue key={k} label={k} value={String(v ?? '—')} />
                ))}
            </View>
          ))}
        </AsyncStateView>
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', gap: 6 },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  tabText: { fontFamily: Fonts.semiBold, fontSize: 11, color: Colors.neutral.textPrimary },
  tabTextActive: { color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
  btnRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  scheduleBtn: { marginTop: 4, alignSelf: 'flex-start' },
  scheduleBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.primary.p900 },
});
