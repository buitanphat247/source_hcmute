import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { studentService } from '../../services';
import type { TranscriptCourseItem } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

interface SemesterRecord {
  HocKy?: string;
  TB_HK_10?: number | string;
  TB_HK_4?: number | string;
  TB_TL_HK_10?: number | string;
  TB_TL_HK_4?: number | string;
  DanhSachDiem?: TranscriptCourseItem[];
}

interface AcademicYearRecord {
  NamHoc?: string;
  DanhSachDiemHK?: SemesterRecord[];
}

/**
 * Reconstructed 1:1 from Metro Module 2209 (AcademicRecordsScreen)
 */
export function AcademicRecordsScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [yearGroups, setYearGroups] = useState<AcademicYearRecord[]>([]);
  const [flatCourses, setFlatCourses] = useState<TranscriptCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const spRes = await studentService.fetchStudentStudyPrograms().catch(() => []);
      const rawPrograms = spRes as { tbStudyPrograms?: Array<{ StudyProgramID: string }> } | Array<{ StudyProgramID: string }>;
      const programId = Array.isArray(rawPrograms)
        ? rawPrograms[0]?.StudyProgramID ?? ''
        : rawPrograms?.tbStudyPrograms?.[0]?.StudyProgramID ?? '';

      const res = await studentService.fetchAcademicRecord(programId);
      if (Array.isArray(res)) {
        const first = res[0] as AcademicYearRecord | undefined;
        if (first && Array.isArray(first.DanhSachDiemHK)) {
          setYearGroups(res as AcademicYearRecord[]);
          const allCourses: TranscriptCourseItem[] = [];
          for (const yr of res as AcademicYearRecord[]) {
            for (const hk of yr.DanhSachDiemHK ?? []) {
              allCourses.push(...(hk.DanhSachDiem ?? []));
            }
          }
          setFlatCourses(allCourses);
        } else {
          setYearGroups([]);
          setFlatCourses(res as TranscriptCourseItem[]);
        }
      } else {
        setYearGroups([]);
        setFlatCourses([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải kết quả học tập');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return flatCourses;
    return flatCourses.filter((item) =>
      AppUtils.removeDiacritics(`${item.CurriculumID ?? ''} ${item.CurriculumNamePrint ?? ''}`.toLowerCase()).includes(q)
    );
  }, [flatCourses, search]);

  return (
    <ScreenScaffold title="Kết quả học tập">
      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm mã hoặc tên học phần..." />
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Chưa có dữ liệu điểm học phần."
        onRetry={load}
      >
        {yearGroups.length > 0 && !search.trim()
          ? yearGroups.map((yr, yIdx) => (
              <View key={yr.NamHoc ?? String(yIdx)} style={styles.yearBlock}>
                <Text style={styles.yearHeader}>Năm học {yr.NamHoc ?? '—'}</Text>
                {(yr.DanhSachDiemHK ?? []).map((hk, hIdx) => (
                  <View key={hk.HocKy ?? String(hIdx)} style={styles.semesterBlock}>
                    <Text style={styles.semesterHeader}>{hk.HocKy ?? 'Học kỳ'}</Text>
                    <ListKeyValue label="TB HK (10 / 4)" value={`${hk.TB_HK_10 ?? '—'} / ${hk.TB_HK_4 ?? '—'}`} />
                    <ListKeyValue label="Tích lũy (10 / 4)" value={`${hk.TB_TL_HK_10 ?? '—'} / ${hk.TB_TL_HK_4 ?? '—'}`} />
                    {(hk.DanhSachDiem ?? []).map((item, cIdx) => (
                      <Pressable
                        key={`${item.CurriculumID ?? ''}-${cIdx}`}
                        style={styles.card}
                        onPress={() =>
                          navigation.navigate('MarkDetailScreen', {
                            studyUnitId: item.CurriculumID,
                            curriculumName: item.CurriculumNamePrint,
                          })
                        }
                      >
                        <View style={styles.rowBetween}>
                          <Text style={styles.course}>{item.CurriculumNamePrint}</Text>
                          <Text style={styles.score}>{item.DiemTK ?? '—'}</Text>
                        </View>
                        <Text style={styles.meta}>
                          {item.CurriculumID} • {item.Credits} TC • Điểm chữ: {item.DiemChu ?? '—'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ))}
              </View>
            ))
          : filtered.map((item, idx) => (
              <Pressable
                key={`${item.CurriculumID}-${idx}`}
                style={styles.card}
                onPress={() =>
                  navigation.navigate('MarkDetailScreen', {
                    studyUnitId: item.CurriculumID,
                    curriculumName: item.CurriculumNamePrint,
                  })
                }
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.course}>{item.CurriculumNamePrint}</Text>
                  <Text style={styles.score}>{item.DiemTK ?? '—'}</Text>
                </View>
                <Text style={styles.meta}>
                  {item.CurriculumID} • {item.Credits} TC • Điểm chữ: {item.DiemChu ?? '—'}
                </Text>
              </Pressable>
            ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  yearBlock: { gap: 8 },
  yearHeader: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900 },
  semesterBlock: { gap: 6 },
  semesterHeader: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.textPrimary },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  course: { flex: 1, fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.textPrimary },
  score: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.primary.p900 },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary, marginTop: 4 },
});
