import { ENDPOINTS, commonAttendanceGet, commonAttendancePost, commonGet, commonPost } from '../api';
import type {
  AdvisingClassDetailRequest,
  AttendanceCampusResponse,
  AttendanceStudentItem,
  BorrowRoomRequest,
  CacheAttendanceRequest,
  CancelClassRemoveRequest,
  DiscussionInsertRequest,
  EmptyRoomQueryRequest,
  FourParamBodyRequest,
  GenerateQrRequest,
  IdBodyRequest,
  MakeupAvailableRoomRequest,
  ProfessorInfoResponse,
  SingleParamBodyRequest,
  SubmitAttendanceRequest,
  SubmitCancelClassRequest,
  SubmitMakeUpRequest,
  SyncAttendanceBodyRequest,
  TeachingCourseItem,
  TeachingScheduleBodyRequest,
  ThreeParamBodyRequest,
  TwoParamBodyRequest,
  WeekScheduleIdBodyRequest,
  YearTermIdBodyRequest,
  YearTermUpperBodyRequest,
} from '../types';

/**
 * Reconstructed 1:1 from Metro Modules 1117, 2048 & 2051 (API_CONTRACTS_VERIFIED.json)
 */
export const lecturerService = {
  getYearStudyAndTerm: () => commonGet(ENDPOINTS.COMMON.PROFESSOR_YEAR_AND_TERM),
  getWeeks: (payload: YearTermIdBodyRequest) =>
    commonPost(ENDPOINTS.COMMON.PROFESSOR_WEEK, payload),
  getAdvisorStudentYearAndTerm: (payload: SingleParamBodyRequest) =>
    commonPost(ENDPOINTS.COMMON.PROFESSOR_STUDENT_YEAR_AND_TERM, payload),
  getAdminYears: () => commonGet(ENDPOINTS.COMMON.PROFESSOR_ADMIN_YEARS),
  getAdminWeeks: (year: string) => commonGet(ENDPOINTS.COMMON.PROFESSOR_ADMIN_WEEKS(year)),
  fetchProfessorInformation: () =>
    commonGet<ProfessorInfoResponse>(ENDPOINTS.PROFESSOR.PERSONAL_INFO),
  fetchInstructorTeachingSchedule: (payload: TeachingScheduleBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.TEACHING_SCHEDULE, payload),
  fetchInstructorProctoringExamSchedule: (payload: YearTermIdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.EXAM_PROCTORING, payload),
  fetchLecturerRegisteredTeachingCourse: (payload: YearTermIdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.SCHEDULES_REGIST, payload),
  fetchTeachingCourse: (payload: YearTermIdBodyRequest) =>
    commonPost<TeachingCourseItem[]>(ENDPOINTS.PROFESSOR.TEACHING_HOURS, payload),
  fetchLecturerTeachingScheduleByCourse: (payload: IdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.TEACHING_HOURS_DETAIL, payload),
  fetchTeachingClass: (payload: YearTermUpperBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.TEACHING_CLASSES, payload),
  fetchTeachingDateByClass: (payload: IdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.TEACHING_CLASS_DATES, payload),
  fetchStudentAttendanceByTeachingDateByClass: (payload: WeekScheduleIdBodyRequest) =>
    commonPost<AttendanceStudentItem[]>(ENDPOINTS.PROFESSOR.STUDENTS_IN_STUDY_UNIT, payload),
  submitStudentAttendanceByClassDate: (payload: SubmitAttendanceRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.SUBMIT_ATTENDANCE, payload),
  fetchSyncAttendanceList: (payload: SyncAttendanceBodyRequest) =>
    commonPost<AttendanceStudentItem[]>(ENDPOINTS.PROFESSOR.LOAD_SYNCED_ATTENDANCE, payload),
  fetchCacheAttendance: (payload: CacheAttendanceRequest) =>
    commonAttendancePost(ENDPOINTS.ATTENDANCE.GET_CACHE_ATTENDANCE, payload),
  getAttendanceCampus: () =>
    commonAttendanceGet<AttendanceCampusResponse[]>(ENDPOINTS.ATTENDANCE.GET_ALL_CAMPUS_CLIENT),
  generateAttendanceQRCode: (payload: GenerateQrRequest) =>
    commonAttendancePost(ENDPOINTS.ATTENDANCE.QR_GENERATOR, payload),
  fetchMarkDetailByAdvisor: (payload: TwoParamBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.MARK_BY_STUDY_UNIT, payload),
  fetchInstructorStudyProgramsForStudent: (payload: SingleParamBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_STUDENT_STUDY_PROGRAMS, payload),
  fetchAdvisingClass: (payload: YearTermIdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_CLASSES, payload),
  fetchClassStudents: (payload: AdvisingClassDetailRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_CLASS_STUDENTS, payload),
  fetchAcademicStatsByAdvisingClass: (payload: AdvisingClassDetailRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_ACADEMIC_STATS, payload),
  fetchExtracurricularTrainingByAdvisingClass: (payload: AdvisingClassDetailRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_BEHAVIOR_SCORE, payload),
  fetchAcademicRecordByAdvisingClass: (payload: AdvisingClassDetailRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_TRAINING_RESULTS, payload),
  fetchStudentInfoByAdvisor: (payload: SingleParamBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_STUDENT_INFO, payload),
  fetchStudentScheduleByAdvisor: (payload: ThreeParamBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_STUDENT_SCHEDULE, payload),
  fetchStudentAcademicRecordByAdvisor: (payload: FourParamBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ADVISOR_STUDENT_MARKS, payload),
  fetchProfessorCampusAndBuilding: () => commonGet(ENDPOINTS.PROFESSOR.CAMPUS_AND_BUILDING),
  fetchProfessorEmptyRooms: (payload: EmptyRoomQueryRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.EMPTY_ROOMS, payload),
  fetchProfessorRequestedRooms: (payload: YearTermIdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ROOM_BORROW_REGISTED, payload),
  submitLecturerRequestRoom: (payload: BorrowRoomRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ROOM_BORROW_SUBMIT, payload),
  removeProfessorRequestedRoom: (id: string) =>
    commonPost(ENDPOINTS.PROFESSOR.ROOM_BORROW_DELETE(id)),
  fetchCancelMakeupClassStatusDictionary: () =>
    commonGet(ENDPOINTS.PROFESSOR.CANCEL_MAKEUP_STATUS_DICT),
  fetchListReasonCancelClass: () => commonGet(ENDPOINTS.PROFESSOR.CANCEL_REASONS),
  fetchCancelClassRegistration: (payload: YearTermUpperBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.CANCEL_CLASS_LIST, payload),
  submitCancelClassRegistration: (payload: SubmitCancelClassRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.CANCEL_CLASS_SAVE, payload),
  removeProfessorCancelClass: (payload: CancelClassRemoveRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.CANCEL_CLASS_REMOVE, payload),
  fetchAssignedCourseClass: (payload: YearTermUpperBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ASSIGNED_COURSE_CLASSES, payload),
  fetchClassSessionByAssignedCourseClass: (payload: IdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.ASSIGNED_CLASS_SESSIONS, payload),
  fetchMakeUpRegistration: (payload: YearTermUpperBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.MAKEUP_LIST, payload),
  fetchCancelMakeupFormInfo: () => commonGet(ENDPOINTS.PROFESSOR.MAKEUP_FORM_INFO),
  fetchAvailableRoomForMakeupClass: (payload: MakeupAvailableRoomRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.MAKEUP_EMPTY_ROOMS, payload),
  fetchAssignedRoomMakeUpRegistration: (payload: YearTermUpperBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.MAKEUP_ASSIGNED_ROOMS, payload),
  submitLecturerMakeupRegistration: (payload: SubmitMakeUpRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.MAKEUP_SUBMIT, payload),
  removeLecturerMakeupRequest: (payload: IdBodyRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.MAKEUP_REMOVE, payload),
  fetchLecturerDataDiscussion: (unitId: string) =>
    commonGet(ENDPOINTS.PROFESSOR.DISCUSSIONS_BY_UNIT(unitId)),
  addLecturerDataDiscussion: (payload: DiscussionInsertRequest) =>
    commonPost(ENDPOINTS.PROFESSOR.INSERT_DISCUSSION, payload),
  fetchProfessorNotification: () => commonGet(ENDPOINTS.PROFESSOR.NOTIFICATIONS),
  fetchProfessorNotificationDetail: (p1: string) =>
    commonGet(ENDPOINTS.PROFESSOR.NOTIFICATION_DETAIL(p1)),
};
