import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold, SearchBar } from '../../components';
import { useAsyncResource } from '../../hooks';
import { courseRegistrationService, studentService } from '../../services';
import { AppUtils, Colors, Fonts } from '../../utils';

interface EquivalencyItem {
  CurriculumID?: string;
  CurriculumName?: string;
  EquivalentCurriculumID?: string;
  EquivalentCurriculumName?: string;
  Credits?: number;
}

/**
 * Reconstructed 1:1 from Metro Module 2177 (CourseEquivalencyScreen)
 */
export function CourseEquivalencyScreen(): React.ReactElement {
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useAsyncResource<EquivalencyItem[]>(
    async () => {
      try {
        const res = await courseRegistrationService.fetchCourseEquivalency();
        if (Array.isArray(res) && res.length > 0) return res as EquivalencyItem[];
      } catch {
        // Fallback to student endpoint when portal token is unavailable
      }
      const fallback = await studentService.fetchEquivalentCourses();
      return Array.isArray(fallback) ? (fallback as EquivalencyItem[]) : [];
    },
    []
  );

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(search.trim().toLowerCase());
    if (!q) return data;
    return data.filter((item) =>
      AppUtils.removeDiacritics(
        `${item.CurriculumID ?? ''} ${item.CurriculumName ?? ''} ${item.EquivalentCurriculumID ?? ''} ${item.EquivalentCurriculumName ?? ''}`.toLowerCase()
      ).includes(q)
    );
  }, [data, search]);

  return (
    <ScreenScaffold title="Học phần tương đương">
      <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm mã hoặc tên học phần..." />
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="Không có dữ liệu học phần tương đương."
        onRetry={reload}
      >
        {filtered.map((item, idx) => (
          <View key={`${item.CurriculumID ?? ''}-${idx}`} style={styles.card}>
            <Text style={styles.title}>{item.CurriculumName ?? item.CurriculumID ?? 'Học phần'}</Text>
            <ListKeyValue label="Mã HP gốc" value={item.CurriculumID ?? '—'} />
            <ListKeyValue
              label="HP tương đương"
              value={`${item.EquivalentCurriculumID ?? '—'} - ${item.EquivalentCurriculumName ?? '—'}`}
            />
            {item.Credits !== undefined ? <ListKeyValue label="Số tín chỉ" value={String(item.Credits)} /> : null}
          </View>
        ))}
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
    gap: 4,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
});
