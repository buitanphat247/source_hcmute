import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { YearTermResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

interface AdvisingClassItem {
  Id?: string;
  ClassStudentID?: string;
  ClassStudentName?: string;
  TotalStudents?: number;
  SoSinhVien?: number;
}

/**
 * Reconstructed 1:1 from Metro Module 2254 (AcademicAdvisingScreen)
 */
export function AcademicAdvisingScreen(): React.ReactElement {
  const navigation = useNavigation<any>();
  const [yearTerms, setYearTerms] = useState<YearTermResponse[]>([]);
  const [selectedYT, setSelectedYT] = useState<YearTermResponse | null>(null);
  const [classes, setClasses] = useState<AdvisingClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (yt?: YearTermResponse) => {
    setLoading(true);
    setError(null);
    try {
      let target = yt;
      if (!target) {
        const list = await lecturerService.getYearStudyAndTerm();
        const arr = Array.isArray(list) ? (list as YearTermResponse[]) : [];
        setYearTerms(arr);
        target = arr.find((x) => x.IsCurrent) ?? arr[0];
        if (target) setSelectedYT(target);
      }
      if (target) {
        const res = await lecturerService.fetchAdvisingClass({
          YearStudy: target.YearStudy,
          TermId: target.TermID,
        });
        setClasses(Array.isArray(res) ? (res as AdvisingClassItem[]) : []);
      } else {
        setClasses([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách lớp cố vấn');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenScaffold title="Cố vấn học tập" subtitle={selectedYT ? `${selectedYT.YearStudy} • ${selectedYT.TermID}` : undefined}>
      {yearTerms.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {yearTerms.map((yt) => {
            const active = selectedYT?.YearStudy === yt.YearStudy && selectedYT?.TermID === yt.TermID;
            return (
              <Pressable
                key={`${yt.YearStudy}-${yt.TermID}`}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setSelectedYT(yt);
                  void load(yt);
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {yt.YearStudy} ({yt.TermID})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={classes.length === 0}
        emptyMessage="Không có lớp sinh viên cố vấn."
        onRetry={() => load(selectedYT ?? undefined)}
      >
        {classes.map((c, idx) => {
          const classId = c.ClassStudentID ?? c.Id ?? String(idx);
          return (
            <Pressable
              key={classId}
              style={styles.card}
              onPress={() =>
                navigation.navigate('ClassStudentsScreen', {
                  classId,
                  className: c.ClassStudentName ?? classId,
                  yearStudy: selectedYT?.YearStudy ?? '',
                  termId: selectedYT?.TermID ?? '',
                })
              }
            >
              <Text style={styles.title}>{c.ClassStudentName ?? classId}</Text>
              <ListKeyValue label="Mã lớp" value={classId} />
              <ListKeyValue label="Sĩ số" value={String(c.SoSinhVien ?? c.TotalStudents ?? 0)} />
            </Pressable>
          );
        })}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  chipRow: { gap: 8 },
  chip: {
    paddingHorizontal: 12,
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
  title: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
});
