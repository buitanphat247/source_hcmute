import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ScreenScaffold, SearchBar } from '../../components';
import { studentService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface StudyProgramOption {
  StudyProgramID: string;
  StudyProgramName: string;
}

interface ProgramCourseItem {
  CurriculumID?: string;
  CurriculumName?: string;
  Credits?: number;
  TermID?: string;
  YearStudy?: string;
  IsRequired?: boolean;
  StudyUnitType?: string;
}

/**
 * Reconstructed 1:1 from Metro Module 2162 (StudyProgramScreen)
 */
export function StudyProgramScreen(): React.ReactElement {
  const [programs, setPrograms] = useState<StudyProgramOption[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [courses, setCourses] = useState<ProgramCourseItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentService.fetchStudentStudyPrograms();
      const raw = res as { tbStudyPrograms?: StudyProgramOption[] } | StudyProgramOption[];
      const list = Array.isArray(raw) ? raw : raw?.tbStudyPrograms ?? [];
      setPrograms(list);
      const firstId = list[0]?.StudyProgramID ?? '';
      setSelectedProgramId(firstId);
      if (firstId) {
        const courseRes = await studentService.fetchStudentCoursesByStudyProgram(firstId);
        setCourses(Array.isArray(courseRes) ? (courseRes as ProgramCourseItem[]) : []);
      } else {
        setCourses([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải chương trình đào tạo');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPrograms();
  }, [loadPrograms]);

  const handleSelectProgram = async (programId: string) => {
    setSelectedProgramId(programId);
    setLoading(true);
    try {
      const courseRes = await studentService.fetchStudentCoursesByStudyProgram(programId);
      setCourses(Array.isArray(courseRes) ? (courseRes as ProgramCourseItem[]) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách học phần');
    } finally {
      setLoading(false);
    }
  };

  const terms = useMemo(() => {
    const uniq = new Set<string>();
    for (const c of courses) {
      if (c.TermID) uniq.add(String(c.TermID));
    }
    return ['ALL', ...Array.from(uniq)];
  }, [courses]);

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    return courses.filter((c) => {
      if (selectedTerm !== 'ALL' && String(c.TermID ?? '') !== selectedTerm) return false;
      if (!q) return true;
      const hay = AppUtils.removeDiacritics(`${c.CurriculumID ?? ''} ${c.CurriculumName ?? ''}`.toLowerCase());
      return hay.includes(q);
    });
  }, [courses, search, selectedTerm]);

  return (
    <ScreenScaffold title="Chương trình đào tạo">
      {programs.length > 1 ? (
        <View style={styles.chipRow}>
          {programs.map((p) => (
            <Pressable
              key={p.StudyProgramID}
              style={[styles.chip, selectedProgramId === p.StudyProgramID && styles.chipActive]}
              onPress={() => void handleSelectProgram(p.StudyProgramID)}
            >
              <Text style={[styles.chipText, selectedProgramId === p.StudyProgramID && styles.chipTextActive]}>
                {p.StudyProgramName}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm mã hoặc tên học phần..." />

      {terms.length > 1 ? (
        <View style={styles.chipRow}>
          {terms.map((t) => (
            <Pressable
              key={t}
              style={[styles.chip, selectedTerm === t && styles.chipActive]}
              onPress={() => setSelectedTerm(t)}
            >
              <Text style={[styles.chipText, selectedTerm === t && styles.chipTextActive]}>
                {t === 'ALL' ? 'Tất cả HK' : t}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Không có học phần trong chương trình đào tạo."
        onRetry={loadPrograms}
      >
        {filtered.map((item, idx) => (
          <View key={item.CurriculumID ?? String(idx)} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>{item.CurriculumName ?? 'Học phần'}</Text>
              <Text style={styles.badge}>{item.Credits ?? 0} TC</Text>
            </View>
            <Text style={styles.meta}>
              Mã HP: {item.CurriculumID ?? '—'} • HK: {item.TermID ?? '—'} • {item.IsRequired ? 'Bắt buộc' : 'Tự chọn'}
            </Text>
          </View>
        ))}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.neutral.white,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  chipActive: { backgroundColor: Colors.primary.p900, borderColor: Colors.primary.p900 },
  chipText: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.neutral.textPrimary },
  chipTextActive: { color: Colors.neutral.white },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.textPrimary },
  badge: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.primary.p900,
    backgroundColor: Colors.primary.p50,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  meta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.neutral.textSecondary },
});

