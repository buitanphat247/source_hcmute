import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { ScreenScaffold } from '../../components';
import { useBottomSpace } from '../../hooks';
import { lecturerService, studentService } from '../../services';
import { useAppSelector } from '../../store';
import { Colors, Fonts } from '../../utils';

interface QuickFeature {
  title: string;
  route: string;
  stack?: 'SharedStack';
}

const STUDENT_QUICK_ACTIONS: QuickFeature[] = [
  { title: 'Thời khóa biểu', route: 'ClassScheduleScreen' },
  { title: 'Lịch thi', route: 'ExamScheduleScreen' },
  { title: 'Kết quả học tập', route: 'AcademicRecordsScreen' },
  { title: 'Đăng ký học phần', route: 'CourseRegistrationScreen' },
  { title: 'Học phí', route: 'TuitionFeeScreen' },
  { title: 'Điểm danh QR', route: 'StudentTakeQRAttendanceScreen' },
  { title: 'Chương trình ĐT', route: 'StudyProgramScreen' },
  { title: 'Giấy xác nhận', route: 'ConfirmationLetterScreen' },
  { title: 'Bảng điểm', route: 'AcademicTranscriptScreen' },
  { title: 'Hồ sơ cá nhân', route: 'StudentProfileScreen' },
  { title: 'Thông báo', route: 'NotificationScreen', stack: 'SharedStack' },
  { title: 'Tất cả chức năng', route: 'MenuScreen' },
];

const LECTURER_QUICK_ACTIONS: QuickFeature[] = [
  { title: 'Lịch giảng dạy', route: 'TeachingScheduleScreen' },
  { title: 'Lịch theo học kỳ', route: 'SemesterClassScheduleScreen' },
  { title: 'Điểm danh lớp', route: 'LecturerGetClassAttendanceScreen' },
  { title: 'Điểm danh QR (GV)', route: 'LecturerTakeQRAttendanceScreen' },
  { title: 'Lớp giảng dạy (ĐD)', route: 'AttendanceTeachingClassScreen' },
  { title: 'Giờ giảng dạy', route: 'TeachingHoursScreen' },
  { title: 'Cố vấn học tập', route: 'AcademicAdvisingScreen' },
  { title: 'Báo nghỉ / Dạy bù', route: 'CancelClassScreen' },
  { title: 'Mượn phòng học', route: 'RequestedRoomScreen' },
  { title: 'Lịch coi thi', route: 'ExamProctoringScheduleScreen' },
  { title: 'Thông báo', route: 'NotificationScreen', stack: 'SharedStack' },
  { title: 'Tài khoản', route: 'AccountScreen', stack: 'SharedStack' },
  { title: 'Tất cả chức năng', route: 'MenuScreen' },
];

/**
 * Reconstructed 1:1 from Metro Modules 2116 & 2117 (HomeScreen + useHomeDashboardData)
 */
export function HomeScreen(): React.ReactElement {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const bottomSpace = useBottomSpace();
  const { role, displayName, userId } = useAppSelector((s) => s.userState);
  const studentName = useAppSelector((s) => s.studentInformation.sinhVien?.FullName);
  const professorName = useAppSelector((s) => s.professorInformation.professor?.FullName);
  const customer = useAppSelector((s) => s.appConfig.customer);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const list =
          role === 'GV'
            ? await lecturerService.fetchProfessorNotification()
            : await studentService.fetchStudentNotification();
        if (Array.isArray(list)) {
          setUnreadCount(list.filter((n) => !n.IsRead).length);
        }
      } catch {
        // Non-blocking dashboard badge update
      }
    };
    void fetchUnread();
  }, [role]);

  const actions = role === 'GV' ? LECTURER_QUICK_ACTIONS : STUDENT_QUICK_ACTIONS;
  const resolvedName = (role === 'GV' ? professorName : studentName) || displayName || userId;

  return (
    <ScreenScaffold
      title={t('appName')}
      subtitle={`${resolvedName} • ${role === 'GV' ? 'Giảng viên' : 'Sinh viên'} • ${customer}`}
    >
      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>Thông báo chưa đọc: {unreadCount}</Text>
        <Pressable
          onPress={() => navigation.navigate('SharedStack', { screen: 'NotificationScreen' })}
        >
          <Text style={styles.summaryLink}>Xem ngay</Text>
        </Pressable>
      </View>

      <View style={[styles.grid, { paddingBottom: bottomSpace }]}>
        {actions.map((item) => (
          <Pressable
            key={`${item.stack ?? 'local'}-${item.route}`}
            style={styles.card}
            onPress={() => {
              if (item.stack) {
                navigation.navigate(item.stack, { screen: item.route });
              } else {
                navigation.navigate(item.route);
              }
            }}
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
          </Pressable>
        ))}
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primary.p50,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.primary.p200,
  },
  summaryText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.primary.p900 },
  summaryLink: { fontFamily: Fonts.bold, fontSize: 13, color: Colors.primary.p900 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    width: '48%',
    backgroundColor: Colors.neutral.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  cardTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.primary.p900 },
});
