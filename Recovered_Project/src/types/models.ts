export type AppRole = 'SV' | 'GV' | 'CSV' | 'guest';

export interface AppConfigState {
  customer: string;
  customerFullVi: string;
  customerFullEn: string;
  ebillUrl: string;
  ebillCustomerId: string;
  gpaScales: string[];
  languages: string[];
  isInitializing: boolean;
  isBiometrySupported: boolean;
  isBiometryEnabled: boolean;
  isUpdatingHomeFeature: boolean;
}

export interface UserState {
  isAuthenticated: boolean;
  role: AppRole;
  displayName: string;
  userId: string;
}

export interface NotificationItem {
  id: string;
  MessageSubject: string;
  SenderID: string;
  SenderName: string;
  CreationDate: string;
  IsRead: boolean;
  Content: string;
}

export interface CourseScheduleItem {
  courseCode?: string;
  courseName?: string;
  ScheduleStudyUnitID?: string;
  CurriculumID?: string;
  CurriculumName?: string;
  DayOfWeek: string;
  PeriodID?: string;
  Periods?: string;
  beginTime?: string;
  BeginDate?: string;
  EndDate?: string;
  room?: string;
  RoomID?: string;
  buildingName?: string;
  campusName?: string;
  lecturer?: string;
  ProfessorName?: string;
}

export interface ExamScheduleItem {
  CurriculumID: string;
  CurriculumName: string;
  NgayThi: string;
  GioThi: string;
  PhongThi: string;
  DiaDiem: string;
  LanThi: string;
  Year_Term: string;
}

export interface TranscriptCourseItem {
  id?: string;
  term?: string;
  courseCode?: string;
  courseName?: string;
  CurriculumID?: string;
  CurriculumNamePrint?: string;
  credits?: number;
  Credits?: number;
  score10?: number;
  score4?: number;
  DiemTK?: number | string;
  DiemChu?: string;
  gradeLetter?: string;
}

export interface InvoiceItem {
  SoHoaDon: string;
  NoiDungThu: string;
  Year_Term?: string;
  amount: number;
  status: 'paid' | 'unpaid';
  OrderID?: string;
  Description?: string;
  YearStudy?: string;
  TermID?: string;
  Amount?: number;
  PaymentDate?: string;
  Status?: string;
}

export interface QRCodeItem {
  id: string;
  description: string;
  amount: number;
  qrPayload: string;
}

export interface TeachingCourseItem {
  ScheduleStudyUnitID: string;
  StudyUnitID?: string;
  CurriculumName: string;
  Year_Term?: string;
  studentCount?: number;
  room?: string;
  Credits?: number;
  TotalHours?: number;
}

export interface AttendanceStudentItem {
  studentId?: string;
  fullName?: string;
  status?: 'PENDING' | 'SYNCED' | string;
  checkedInAt?: string;
  StudentID?: string;
  FullName?: string;
  Status?: string;
  Note?: string;
  SoTietTre?: number;
}

export interface FeatureMenuItem {
  id: string;
  title: string;
  category: string;
  route: string;
}
