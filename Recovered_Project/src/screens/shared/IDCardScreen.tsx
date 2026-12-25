import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { ScreenScaffold } from '../../components';
import { lecturerService, studentService } from '../../services';
import type { RootState } from '../../store';
import type { ProfessorInfoResponse, StudentInfoResponse } from '../../types';
import { Colors, Fonts } from '../../utils';

/**
 * Reconstructed 1:1 from Metro Module 2134 (IDCardScreen)
 */
export function IDCardScreen(): React.ReactElement {
  const { t } = useTranslation();
  const user = useSelector((s: RootState) => s.userState);
  const [studentInfo, setStudentInfo] = useState<StudentInfoResponse | null>(null);
  const [profInfo, setProfInfo] = useState<ProfessorInfoResponse | null>(null);

  useEffect(() => {
    if (user.role === 'GV') {
      lecturerService
        .fetchProfessorInformation()
        .then(setProfInfo)
        .catch(() => undefined);
    } else if (user.role === 'SV' || user.role === 'CSV') {
      studentService
        .fetchStudentInformation()
        .then((res) => {
          const raw = res as { sinhVien?: StudentInfoResponse };
          setStudentInfo(raw?.sinhVien ?? res);
        })
        .catch(() => undefined);
    }
  }, [user.role]);

  const fullName = studentInfo?.FullName ?? profInfo?.FullName ?? user.displayName;
  const memberId = studentInfo?.StudentID ?? profInfo?.ProfessorID ?? user.userId;
  const department = studentInfo?.DepartmentName ?? profInfo?.DepartmentName ?? '—';
  const secondaryLine =
    user.role === 'GV'
      ? profInfo?.ChuyenNganh ?? profInfo?.AcademicTitleName ?? 'Giảng viên'
      : studentInfo?.AcademicYear ?? studentInfo?.ClassStudentName ?? '—';

  return (
    <ScreenScaffold title={t('idCard')}>
      <View style={styles.idCard}>
        <View style={styles.headerRow}>
          <Image
            source={require('../../assets/images/assets_logo_hcmute.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.headerText}>
            <Text style={styles.uniName}>MY HCMUTE</Text>
            <Text style={styles.cardType}>{user.role === 'GV' ? 'THẺ GIẢNG VIÊN' : 'THẺ SINH VIÊN ĐIỆN TỬ'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Họ và tên:</Text>
          <Text style={styles.value}>{fullName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Mã số:</Text>
          <Text style={styles.value}>{memberId}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Khoa / Đơn vị:</Text>
          <Text style={styles.value}>{department}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>{user.role === 'GV' ? 'Chuyên ngành:' : 'Niên khóa / Lớp:'}</Text>
          <Text style={styles.value}>{secondaryLine}</Text>
        </View>

        <View style={styles.barcodeBox}>
          <Text style={styles.barcodeText}>|||| || |||| | |||| {memberId}</Text>
        </View>
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  idCard: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.primary.p300,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
    paddingBottom: 12,
    gap: 12,
  },
  logo: { width: 44, height: 44 },
  headerText: { flex: 1 },
  uniName: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.primary.p900 },
  cardType: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.secondary.s700 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.neutral.textSecondary },
  value: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.neutral.textPrimary, flex: 1, textAlign: 'right' },
  barcodeBox: {
    marginTop: 12,
    paddingVertical: 12,
    backgroundColor: Colors.neutral.background,
    borderRadius: 8,
    alignItems: 'center',
  },
  barcodeText: { fontFamily: Fonts.bold, fontSize: 14, letterSpacing: 2, color: Colors.neutral.textPrimary },
});
