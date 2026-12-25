export type UserRole = 'SV' | 'GV' | 'CSV' | 'guest';

export type RootStackParamList = {
  SplashScreen: undefined;
  OnboardingScreen: undefined;
  LoginScreen: undefined;
  ForgotPasswordScreen: undefined;
  AdmissionLoginScreen: undefined;
  AdmissionMenuScreen: undefined;
  AdmissionScreen: undefined;
  StudentStack: undefined;
  LecturerStack: undefined;
  SharedStack: undefined;
};

export type StudentStackParamList = {
  HomeScreen: undefined;
  StudentProfileScreen: undefined;
  StudyProgramScreen: undefined;
  ClassScheduleScreen: undefined;
  StudentScheduleScreen: {
    classStudent?: {
      studentID: string;
      studentName?: string;
      year: string;
      termID: string;
    };
  } | undefined;
  ExamScheduleScreen: undefined;
  AcademicTranscriptScreen: undefined;
  AcademicDecisionScreen: undefined;
  AcademicRecordsScreen: undefined;
  MarkDetailScreen: { studyUnitId?: string; studentId?: string; curriculumName?: string } | undefined;
  CourseRegistrationScreen: undefined;
  CourseClassRegistrationScreen:
    | {
        studyProgramId?: string;
        registrationTypeId?: string;
        turnId?: string;
        isTransfer?: boolean;
        selectedCourse?: {
          StudyUnitID?: string;
          CurriculumID?: string;
          CurriculumName?: string;
        };
      }
    | undefined;
  CourseLookupScreen: undefined;
  CourseEquivalencyScreen: undefined;
  CourseDiscussionScreen: { scheduleStudyUnitId?: string; curriculumName?: string } | undefined;
  StudentCourseDiscussionScreen: undefined;
  CourseRegistrationHistoryScreen: undefined;
  EnrollmentResultScreen: undefined;
  ExtracurricularTrainingScreen: undefined;
  CertificateScreen: undefined;
  ConfirmationLetterScreen: undefined;
  GraduationAssessmentScreen: undefined;
  GraduationDiscussionScreen: { MaChuanXet?: string; MaDotXet?: string; TenDot?: string } | undefined;
  ThesisDefenseScheduleScreen: undefined;
  AttendanceRecordScreen: undefined;
  StudentTakeQRAttendanceScreen: undefined;
  ResidencyBottomTabScreen: undefined;
  InvoiceScreen: undefined;
  InvoiceDetailsScreen: { invoiceId?: string } | undefined;
  TuitionFeeScreen: undefined;
  TuitionFeeExtensionScreen: undefined;
  TuitionPolicyScreen: undefined;
  EBillScreen: undefined;
  QRPaymentScreen: { invoiceId?: string } | undefined;
  ExaminationScreen: undefined;
  MedicalSupplyScreen: undefined;
  ReceptionScreen: undefined;
  UnderlyingConditionScreen: undefined;
  MenuScreen: undefined;
};

export type LecturerStackParamList = {
  HomeScreen: undefined;
  TeachingScheduleScreen: undefined;
  SemesterClassScheduleScreen: undefined;
  TeachingHoursScreen: undefined;
  TeachingHoursDetailScreen: { courseId?: string; curriculumName?: string } | undefined;
  LecturerGetClassAttendanceScreen: undefined;
  LecturerTakeQRAttendanceScreen: { classId?: string } | undefined;
  ProfessorProfileScreen: undefined;
  AcademicAdvisingScreen: undefined;
  ClassStudentsScreen:
    | { classId?: string; className?: string; yearStudy?: string; termId?: string }
    | undefined;
  StudentScheduleScreen:
    | {
        classStudent?: {
          studentID: string;
          studentName?: string;
          year: string;
          termID: string;
        };
      }
    | undefined;
  MarkDetailScreen: { studyUnitId?: string; studentId?: string; curriculumName?: string } | undefined;
  AttendanceTeachingClassScreen: undefined;
  AttendanceTakingScreen: { scheduleStudyUnitId?: string; curriculumName?: string } | undefined;
  ExamProctoringScheduleScreen: undefined;
  CancelClassScreen: undefined;
  MakeUpScreen: undefined;
  RequestCancelClassScreen: { yearStudy?: string; termId?: string } | undefined;
  RequestedRoomScreen: undefined;
  RoomBorrowScreen: { yearStudy?: string; semesterId?: string } | undefined;
  CourseDiscussionScreen: { scheduleStudyUnitId?: string; curriculumName?: string } | undefined;
  MenuScreen: undefined;
};

export type SharedStackParamList = {
  ProfileScreen: undefined;
  EditProfileScreen: { userSectionInfor?: string[] } | undefined;
  AccountScreen: undefined;
  ChangePasswordScreen: undefined;
  NotificationScreen: undefined;
  NotificationDetailScreen: { notificationId: string; title?: string; body?: string };
  IDCardScreen: undefined;
};
