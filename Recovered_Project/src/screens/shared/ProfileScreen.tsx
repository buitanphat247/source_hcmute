import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AsyncStateView, ScreenScaffold } from '../../components';
import { lecturerService, studentService } from '../../services';
import {
  useAppDispatch,
  useAppSelector,
  updateProfessor,
  updateStudent,
  updateStudentProfilePicture,
} from '../../store';
import type { ProfessorInfoResponse, StudentInfoResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

export function ProfileScreen(): React.ReactElement {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.userState);
  const sinhVien = useAppSelector((s) => s.studentInformation.sinhVien);
  const avatar = useAppSelector((s) => s.studentInformation.profilePicture);
  const professor = useAppSelector((s) => s.professorInformation.professor);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (user.role === 'GV') {
        const res = await lecturerService.fetchProfessorInformation();
        if (res && typeof res === 'object') {
          dispatch(updateProfessor(res as ProfessorInfoResponse));
        }
      } else {
        const [infoRes, picRes] = await Promise.all([
          studentService.fetchStudentInformation(),
          studentService.fetchStudentProfilePicture().catch(() => null),
        ]);
        if (infoRes && typeof infoRes === 'object') {
          dispatch(updateStudent(infoRes as StudentInfoResponse));
        }
        if (typeof picRes === 'string' && picRes) {
          dispatch(updateStudentProfilePicture(picRes));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thông tin hồ sơ.');
    } finally {
      setLoading(false);
    }
  }, [dispatch, user.role]);

  useEffect(() => {
    void load();
  }, [load]);

  const resolvedName =
    (user.role === 'GV' ? professor?.FullName : sinhVien?.FullName) || user.displayName;
  const resolvedEmail =
    (user.role === 'GV' ? professor?.Email : sinhVien?.Email) || '—';
  const resolvedDept =
    (user.role === 'GV' ? professor?.DepartmentName : sinhVien?.DepartmentName) || '—';

  return (
    <ScreenScaffold title={t('profile')}>
      <AsyncStateView
        loading={loading && !resolvedName}
        error={error && !resolvedName ? error : null}
        isEmpty={false}
        emptyMessage="Chưa có thông tin hồ sơ."
        onRetry={load}
      >
        <View style={styles.card}>
          <Text style={styles.label}>Họ và tên</Text>
          <Text style={styles.value}>{resolvedName}</Text>
          <Text style={styles.label}>Mã định danh</Text>
          <Text style={styles.value}>{user.userId}</Text>
          <Text style={styles.label}>Vai trò</Text>
          <Text style={styles.value}>{user.role}</Text>
          <Text style={styles.label}>Đơn vị / Khoa</Text>
          <Text style={styles.value}>{resolvedDept}</Text>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{resolvedEmail}</Text>
          {avatar ? (
            <>
              <Text style={styles.label}>Ảnh đại diện</Text>
              <Text style={styles.value} numberOfLines={1}>
                Đã tải ({avatar.length} ký tự)
              </Text>
            </>
          ) : null}
        </View>
      </AsyncStateView>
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
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.neutral.textSecondary,
    marginTop: 8,
  },
  value: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.neutral.textPrimary,
    marginTop: 2,
  },
});
