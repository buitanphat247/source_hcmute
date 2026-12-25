import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { EmptyState, ScreenScaffold, SearchBar } from '../../components';
import { sessionStorageService } from '../../services';
import {
  completeUpdateHomeFeature,
  updateHomeFeature,
  useAppDispatch,
  useAppSelector,
} from '../../store';
import type { FeatureMenuItem } from '../../types';
import { AppUtils, Colors, Fonts } from '../../utils';

const SHARED_ROUTES = new Set([
  'ProfileScreen',
  'EditProfileScreen',
  'IDCardScreen',
  'AccountScreen',
  'ChangePasswordScreen',
  'NotificationScreen',
]);

const STUDENT_FEATURES: FeatureMenuItem[] = [
  { id: 'f1', title: 'Thời khóa biểu', category: 'Học tập', route: 'ClassScheduleScreen' },
  { id: 'f2', title: 'Lịch thi', category: 'Học tập', route: 'ExamScheduleScreen' },
  { id: 'f3', title: 'Kết quả học tập', category: 'Học tập', route: 'AcademicRecordsScreen' },
  { id: 'f4', title: 'Chương trình đào tạo', category: 'Học tập', route: 'StudyProgramScreen' },
  { id: 'f5', title: 'Quyết định học vụ', category: 'Học tập', route: 'AcademicDecisionScreen' },
  { id: 'f6', title: 'Đăng ký học phần', category: 'Học tập', route: 'CourseRegistrationScreen' },
  { id: 'f7', title: 'Kết quả ghi danh', category: 'Học tập', route: 'EnrollmentResultScreen' },
  { id: 'f8', title: 'Tra cứu học phần', category: 'Học tập', route: 'CourseLookupScreen' },
  { id: 'f9', title: 'Học phần tương đương', category: 'Học tập', route: 'CourseEquivalencyScreen' },
  { id: 'f10', title: 'Thảo luận học phần', category: 'Học tập', route: 'StudentCourseDiscussionScreen' },
  { id: 'f11', title: 'Điểm danh QR', category: 'Học tập', route: 'StudentTakeQRAttendanceScreen' },
  { id: 'f12', title: 'Thống kê chuyên cần', category: 'Học tập', route: 'AttendanceRecordScreen' },
  { id: 'f13', title: 'Điểm rèn luyện', category: 'Sinh viên', route: 'ExtracurricularTrainingScreen' },
  { id: 'f14', title: 'Chứng chỉ', category: 'Sinh viên', route: 'CertificateScreen' },
  { id: 'f15', title: 'Giấy xác nhận', category: 'Sinh viên', route: 'ConfirmationLetterScreen' },
  { id: 'f16', title: 'Đăng ký bảng điểm', category: 'Sinh viên', route: 'AcademicTranscriptScreen' },
  { id: 'f17', title: 'Cư trú (KTX / Ngoại trú)', category: 'Sinh viên', route: 'ResidencyBottomTabScreen' },
  { id: 'f18', title: 'Hồ sơ sinh viên', category: 'Sinh viên', route: 'StudentProfileScreen' },
  { id: 'f19', title: 'Xét tốt nghiệp', category: 'Tốt nghiệp', route: 'GraduationAssessmentScreen' },
  { id: 'f20', title: 'Lịch bảo vệ khóa luận', category: 'Tốt nghiệp', route: 'ThesisDefenseScheduleScreen' },
  { id: 'f21', title: 'Học phí & Công nợ', category: 'Tài chính', route: 'TuitionFeeScreen' },
  { id: 'f22', title: 'Gia hạn học phí', category: 'Tài chính', route: 'TuitionFeeExtensionScreen' },
  { id: 'f23', title: 'Miễn giảm học phí', category: 'Tài chính', route: 'TuitionPolicyScreen' },
  { id: 'f24', title: 'Hóa đơn & Biên lai', category: 'Tài chính', route: 'InvoiceScreen' },
  { id: 'f25', title: 'Hóa đơn điện tử', category: 'Tài chính', route: 'EBillScreen' },
  { id: 'f26', title: 'Thanh toán QR', category: 'Tài chính', route: 'QRPaymentScreen' },
  { id: 'f27', title: 'Khám sức khỏe', category: 'Y tế', route: 'ExaminationScreen' },
  { id: 'f28', title: 'Tiếp nhận bệnh', category: 'Y tế', route: 'ReceptionScreen' },
  { id: 'f29', title: 'Bệnh nền', category: 'Y tế', route: 'UnderlyingConditionScreen' },
  { id: 'f30', title: 'Cấp phát vật tư y tế', category: 'Y tế', route: 'MedicalSupplyScreen' },
  { id: 'f31', title: 'Thông báo', category: 'Hệ thống', route: 'NotificationScreen' },
  { id: 'f32', title: 'Hồ sơ cá nhân', category: 'Tài khoản', route: 'ProfileScreen' },
  { id: 'f33', title: 'Thẻ sinh viên', category: 'Tài khoản', route: 'IDCardScreen' },
  { id: 'f34', title: 'Cài đặt tài khoản', category: 'Tài khoản', route: 'AccountScreen' },
];

const LECTURER_FEATURES: FeatureMenuItem[] = [
  { id: 'l1', title: 'Lịch giảng dạy theo tuần', category: 'Giảng dạy', route: 'TeachingScheduleScreen' },
  { id: 'l2', title: 'Lịch giảng dạy học kỳ', category: 'Giảng dạy', route: 'SemesterClassScheduleScreen' },
  { id: 'l3', title: 'Tổng hợp giờ giảng dạy', category: 'Giảng dạy', route: 'TeachingHoursScreen' },
  { id: 'l4', title: 'Lịch coi thi', category: 'Giảng dạy', route: 'ExamProctoringScheduleScreen' },
  { id: 'l5', title: 'Điểm danh lớp học', category: 'Điểm danh', route: 'AttendanceTeachingClassScreen' },
  { id: 'l6', title: 'Điểm danh QR (SignalR)', category: 'Điểm danh', route: 'LecturerTakeQRAttendanceScreen' },
  { id: 'l7', title: 'Cố vấn học tập', category: 'Cố vấn', route: 'AcademicAdvisingScreen' },
  { id: 'l8', title: 'Báo nghỉ học phần', category: 'Báo nghỉ / Bù', route: 'CancelClassScreen' },
  { id: 'l9', title: 'Đăng ký báo nghỉ', category: 'Báo nghỉ / Bù', route: 'RequestCancelClassScreen' },
  { id: 'l10', title: 'Đăng ký dạy bù', category: 'Báo nghỉ / Bù', route: 'MakeUpScreen' },
  { id: 'l11', title: 'Quản lý mượn phòng', category: 'Phòng học', route: 'RequestedRoomScreen' },
  { id: 'l12', title: 'Đăng ký mượn phòng', category: 'Phòng học', route: 'RoomBorrowScreen' },
  { id: 'l13', title: 'Hồ sơ giảng viên', category: 'Tài khoản', route: 'ProfessorProfileScreen' },
  { id: 'l14', title: 'Thông báo', category: 'Hệ thống', route: 'NotificationScreen' },
  { id: 'l15', title: 'Cài đặt tài khoản', category: 'Tài khoản', route: 'AccountScreen' },
];

/**
 * Reconstructed from Metro Module 2125 (MenuScreen)
 */
export function MenuScreen(): React.ReactElement {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const role = useAppSelector((s) => s.userState.role);
  const isUpdatingHomeFeature = useAppSelector((s) => s.appConfig.isUpdatingHomeFeature);
  const [query, setQuery] = useState('');
  const [pinnedRoutes, setPinnedRoutes] = useState<string[]>([]);

  useEffect(() => {
    void sessionStorageService
      .loadHomeCustomFeatures()
      .then((saved) => {
        if (Array.isArray(saved)) setPinnedRoutes(saved);
      })
      .catch(() => undefined);
  }, []);

  const togglePin = async (route: string) => {
    dispatch(updateHomeFeature());
    const next = pinnedRoutes.includes(route)
      ? pinnedRoutes.filter((r) => r !== route)
      : [...pinnedRoutes, route];
    setPinnedRoutes(next);
    await sessionStorageService.saveHomeCustomFeatures(next).catch(() => undefined);
    dispatch(completeUpdateHomeFeature());
  };

  const features = role === 'GV' ? LECTURER_FEATURES : STUDENT_FEATURES;

  const filtered = useMemo(() => {
    const q = AppUtils.removeDiacritics(query.trim().toLowerCase());
    if (!q) return features;
    return features.filter((f) =>
      AppUtils.removeDiacritics(`${f.title} ${f.category}`.toLowerCase()).includes(q)
    );
  }, [features, query]);

  return (
    <ScreenScaffold
      title={t('menu')}
      subtitle={isUpdatingHomeFeature ? 'Đang lưu ghim...' : `Đã ghim ${pinnedRoutes.length} lối tắt`}
    >
      <SearchBar value={query} placeholder="Tìm chức năng..." onChangeText={setQuery} />
      {filtered.length === 0 ? (
        <EmptyState message="Không tìm thấy chức năng phù hợp." />
      ) : (
        <View style={styles.grid}>
          {filtered.map((item) => {
            const isPinned = pinnedRoutes.includes(item.route);
            return (
              <Pressable
                key={item.id}
                style={styles.card}
                onPress={() => {
                  if (SHARED_ROUTES.has(item.route)) {
                    navigation.navigate('SharedStack', { screen: item.route });
                  } else {
                    navigation.navigate(item.route);
                  }
                }}
                onLongPress={() => void togglePin(item.route)}
              >
                <Text style={styles.category}>
                  {item.category} {isPinned ? '★' : ''}
                </Text>
                <Text style={styles.title}>{item.title}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    width: '48%',
    backgroundColor: Colors.neutral.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  category: { fontFamily: Fonts.medium, fontSize: 11, color: Colors.primary.p700, marginBottom: 4 },
  title: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.neutral.textPrimary },
});
