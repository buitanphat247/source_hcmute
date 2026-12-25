import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { ListKeyValue, ScreenScaffold } from '../../components';
import { lecturerService } from '../../services';
import type { ProfessorInfoResponse } from '../../types';
import { Colors } from '../../utils';

/**
 * Reconstructed from Metro Module 2144 (ProfessorProfileScreen)
 */
export function ProfessorProfileScreen(): React.ReactElement {
  const [info, setInfo] = useState<ProfessorInfoResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    lecturerService
      .fetchProfessorInformation()
      .then((res) => setInfo(res && typeof res === 'object' ? res : null))
      .catch(() => setInfo(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenScaffold title="Hồ sơ giảng viên">
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary.p900} />
      ) : (
        <View style={styles.card}>
          <ListKeyValue label="Họ và tên" value={info?.FullName || 'Giảng viên (Demo)'} />
          <ListKeyValue label="Học vị" value={info?.AcademicDegreeName || '—'} />
          <ListKeyValue label="Học hàm" value={info?.AcademicTitleName || '—'} />
          <ListKeyValue label="Khoa / Bộ môn" value={info?.DepartmentName || '—'} />
          <ListKeyValue label="Chuyên ngành" value={info?.ChuyenNganh || '—'} />
          <ListKeyValue label="Email" value={info?.Email || '—'} />
        </View>
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
});
