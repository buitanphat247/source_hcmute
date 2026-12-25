/**
 * Exact case-sensitive Request DTOs verified against API_CONTRACTS_VERIFIED.json
 * and direct Metro module call-site extraction from Hermes_Source/output.js.
 */
export interface LoginCredentialsRequest {
  UserName: string;
  Password: string;
}

export interface OfficeTokenUpdateRequest {
  username: string;
  password: string;
}

export interface OAuthTokenRequest {
  Token: string;
}

export interface LogoutSsoRequest {
  IdToken: string;
}

export interface PscSsoLoginRequest {
  code: string;
  originUrlRedirect: string;
  codeVerifier: string;
}

export interface ChangePasswordRequest {
  p2: string;
  p3: string;
}

export interface ForgotPasswordRequest {
  p1: string;
  p2: string;
}

export interface DeviceTokenRequest {
  DeviceId: string;
  DeviceToken: string;
}

export interface DeleteDeviceTokenRequest {
  DeviceId: string;
}

/**
 * Populated dynamically from GET api/student/StudentInfoUpdate merged with user edits (M2146).
 */
export interface StudentInfoUpdateRequest {
  DiDong?: string;
  Email?: string;
  ContactAddress?: string;
  NoiSinh?: string;
  DanToc?: string;
  TonGiao?: string;
  SoCMND?: string;
  NgayCapCMND?: string;
  NoiCapCMND?: string;
  HoKhauThuongTru?: string;
  DiaChiLienLac?: string;
  [key: string]: unknown;
}

/** M2401 (L961847-L961854) exact payload sent to /api/Attendance/AttendanceCheckinAsync */
export interface AttendanceCheckinRequest {
  qrValue: string;
  deviceId: string;
  deviceName: string;
  latitude: number;
  longitude: number;
  locationAddress: string;
}

export interface GenerateQrRequest {
  lHPID: string;
  ngayGiang: string;
  time: string;
  campusId?: string;
}

export interface CacheAttendanceRequest {
  scheduleStudyUnitID: string;
  weekScheduleID: string;
  yearStudy: string;
  termId: string;
}

export interface SubmitAttendanceRequest {
  lst: Array<{
    StudentID: string;
    Status: string;
    Note?: string;
    SoTietTre?: number;
  }>;
  comment: string;
  ngaygiang: string;
}

export interface YearTermIdBodyRequest {
  YearStudy: string;
  TermId: string;
}

export interface YearTermUpperBodyRequest {
  YearStudy: string;
  TermID: string;
}

export interface TeachingScheduleBodyRequest {
  YearStudy: string;
  TermId: string;
  Week?: number | string;
}

export interface AdvisingClassDetailRequest {
  YearStudy: string;
  TermId: string;
  Id: string;
}

export interface IdBodyRequest {
  Id: string;
}

/** M2326 (L918721) exact payload for POST api/student/XoaGiaHanHocPhi */
export interface TuitionFeeExtensionDeleteRequest {
  YearStudy: string;
  TermId: string;
  DotGiaHan: string;
}

/** M2044 (L757050) exact payload for POST /api/student/StudentConfirmingOrders (UEL) */
export interface StudentConfirmingOrdersUelRequest {
  StudentID: string;
  YearStudy: string;
  TermID: string;
}

export interface WeekScheduleIdBodyRequest {
  WeekScheduleID: string;
}

export interface SyncAttendanceBodyRequest {
  weekScheduleID: string;
}

/**
 * Positional parameters used by advisor & legacy PSC endpoints (M2042, M2048):
 * - ForgotPassword: p1=UserName, p2=Email
 * - Advisor StudentInfo / StudyProgram: p1=StudentID
 * - Advisor MarkDetail: p1=StudentID, p2=StudyUnitID
 * - Advisor Schedule: p1=StudentID, p2=YearStudy, p3=TermID
 * - Advisor AcademicRecord: p1=StudentID, p2=StudyProgramID, p3=YearStudy('ALL'|'0'), p4=TermID('ALL'|'0')
 * - GraduationDiscussion submit: p1='0', p2=MaChuanXet, p3=MaDot, p4=NoiDung
 */
export interface SingleParamBodyRequest {
  p1: string;
}

export interface TwoParamBodyRequest {
  p1: string;
  p2: string;
}

export interface ThreeParamBodyRequest {
  p1: string;
  p2: string;
  p3: string;
}

export interface FourParamBodyRequest {
  p1: string;
  p2: string;
  p3: string;
  p4: string;
}

/**
 * Course registration request parameters (M2044 L758478-L759265):
 * - ReqParam1: StudyProgramID
 * - ReqParam2: RegistrationTypeID / TermID (for result/history)
 * - ReqParam3: YearID / CourseID
 * - ReqParam4: SemesterID
 * - ReqParam5: SearchString
 */
export interface CourseRegistrationReqParam2Request {
  ReqParam1: string;
  ReqParam2: string;
}

export interface CourseRegistrationReqParam3Request {
  ReqParam1: string;
  ReqParam2: string;
  ReqParam3: string;
}

export interface CourseRegistrationReqParam5Request {
  ReqParam1: string;
  ReqParam2: string;
  ReqParam3: string;
  ReqParam4: string;
  ReqParam5: string;
}

export interface CourseRegistrationUnitItem {
  ScheduleStudyUnitID?: string;
  ScheduleStudyUnitAlias?: string;
  CurriculumID?: string;
  CurriculumName?: string;
  StudyUnitID?: string;
  TypeName?: string;
  [key: string]: unknown;
}

export interface DiscussionInsertRequest {
  ScheduleID: string;
  NoiDung: string;
  NguoiGui: string;
}

/** M2345 (L929771) exact CTIM confirmation letter payload */
export interface ConfirmingOrderCtimRequest {
  ConfirmingOrderID: string;
  RegistNumb: number;
  YearStudy: string;
  TermID: string;
  PrintYearStudy?: string;
  PrintTermID?: string;
  MaLyDo?: string;
  ObjectST?: string;
}

/** M2368 / M2334 / M2340 / M2352 / M2358 / M2363 exact tenant confirmation letter payloads */
export interface ConfirmingOrderSubmitGenericRequest {
  ConfirmingOrderID: string;
  Number: number;
  Note?: string;
}

export interface ConfirmingOrderSubmitUkhRequest extends ConfirmingOrderSubmitGenericRequest {
  NamHoc?: string;
  HocKy?: string;
  YearStudy?: string;
  TermID?: string;
  CoSoNhan?: string;
}

export interface ConfirmingOrderSubmitHcmuteRequest {
  ConfirmingOrderID: string;
  RegistNumb: number;
  YearStudy: string;
  TermID: string;
  PrintYearStudy?: string;
  PrintTermID?: string;
}

export interface ConfirmingOrderSubmitPntRequest extends ConfirmingOrderSubmitGenericRequest {
  YearStudy: string;
  TermID: string;
}

export interface ConfirmingOrderSubmitHuflitRequest {
  ConfirmingOrderID: string;
  CampusID: string;
  NoiDung?: string;
}

export interface ConfirmingOrderSubmitUelRequest {
  ConfirmingOrderID: string;
  Number: number;
  CoSoNhan?: string;
  TermID: string;
  YearStudy: string;
}

export type ConfirmingOrderSubmitRequest =
  | ConfirmingOrderSubmitGenericRequest
  | ConfirmingOrderSubmitUkhRequest
  | ConfirmingOrderSubmitHcmuteRequest
  | ConfirmingOrderCtimRequest
  | ConfirmingOrderSubmitPntRequest
  | ConfirmingOrderSubmitHuflitRequest
  | ConfirmingOrderSubmitUelRequest;

/** M2387 (L954971) exact payload for POST api/student/RegistAcademicTranscript_upd */
export interface AcademicTranscriptSubmitRequest {
  ConfirmingOrderID: string;
  SoLuong: number;
  MaLyDo: string;
  CampusID: string;
}

/** M2398 (L959990 & L960154) exact query & POST DTOs */
export interface GraduationFeedbackQueryParams {
  MaChuanXet: string;
  MaDot: string;
}

export interface GraduationFeedbackRequest {
  p1: string;
  p2: string;
  p3: string;
  p4: string;
}

/** M1660 (L627993) & M1669 (L633614) exact payload for POST api/professor/LuuBuoiBaoNghi */
export interface SubmitCancelClassRequest {
  weekscheduleId: string;
  note: string;
}

/** M2306 (L904903) exact payload for POST api/professor/HuyBuoiBaoNghi */
export interface CancelClassRemoveRequest {
  ID: string;
  RoomID: string;
  Ngay: string;
  PeriodID: number;
  NumberOfPeriods: number;
}

/** M1665 (L631789) exact payload for POST api/professor/getPhongTrong */
export interface MakeupAvailableRoomRequest {
  WeekScheduleID: string;
  RegistDate: string;
  RegistPeriodID: string;
  RegistNumberOfPeriods: string;
  RegistRoomTypeID: string;
  RegistCapacity: string;
  RegistRoomID?: string;
  Other: string;
}

/** M1665 (L630599) exact payload for POST api/professor/DangKyBaoDay */
export interface SubmitMakeUpRequest {
  WeekScheduleId: string;
  RegistDate: string;
  BeginPeriod: string;
  NumberPeriod: string;
  RoomStyle: string;
  RoomLimit: string;
  Room: string;
  OldId?: string;
  Reason: string;
  Note: string;
}

/** M2320 (L914967) exact payload for POST /api/professor/GetEmptyRooms */
export interface EmptyRoomQueryRequest {
  Date: string;
  PeriodID: number;
  NumberOfPeriods: number;
  BuildingID: string;
  CampusID: string;
}

/** M2320 (L915208) exact payload for POST api/professor/BorrowRoomSubmit */
export interface BorrowRoomRequest {
  RegistDate: string;
  YearStudy: string;
  TermId: string;
  RoomId: string;
  LyDo: string;
  PeriodID: number;
  NumberOfPeriods: number;
  BeginPeriod: number;
  EndPeriod: number;
  LyDoKhac: string;
  SDT: string;
}
