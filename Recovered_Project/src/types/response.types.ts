export interface AuthTokenResponse {
  Token?: string;
  RefreshToken?: string;
  Role?: 'SV' | 'GV' | 'CSV';
  UserID?: string;
  FullName?: string;
  ExpiresIn?: number;
}

export interface YearTermResponse {
  YearStudy: string;
  TermID: string;
  IsCurrent?: boolean;
  IsDefault?: boolean;
}

export interface WeekResponse {
  Week: number;
  WeekOfYear?: number;
  DisPlayWeek?: string;
  BeginDate: string;
  EndDate: string;
}

export interface StudentInfoResponse {
  StudentID: string;
  FullName: string;
  BirthDay?: string;
  ClassStudentName?: string;
  DepartmentName?: string;
  MajorName?: string;
  AcademicYear?: string;
  Email?: string;
  DiDong?: string;
  ProfilePicture?: string;
}

export interface ProfessorInfoResponse {
  ProfessorID: string;
  FullName: string;
  AcademicDegreeName?: string;
  AcademicTitleName?: string;
  DepartmentName?: string;
  ChuyenNganh?: string;
  Email?: string;
  ContactAddress?: string;
  BirthDay?: string;
  BirthPlace?: string;
}

export interface AttendanceCampusResponse {
  CampusID: string;
  CampusName: string;
  Address?: string;
}

