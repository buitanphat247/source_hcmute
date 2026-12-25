import { ENDPOINTS, commonAttendancePost, commonGet, commonPost } from '../api';
import { ENV } from '../config';
import type {
  AcademicTranscriptSubmitRequest,
  AttendanceCheckinRequest,
  ConfirmingOrderCtimRequest,
  ConfirmingOrderSubmitRequest,
  CourseScheduleItem,
  DiscussionInsertRequest,
  ExamScheduleItem,
  GraduationFeedbackQueryParams,
  GraduationFeedbackRequest,
  InvoiceItem,
  NotificationItem,
  StudentConfirmingOrdersUelRequest,
  StudentInfoResponse,
  StudentInfoUpdateRequest,
  TranscriptCourseItem,
  TuitionFeeExtensionDeleteRequest,
  WeekResponse,
  YearTermResponse,
} from '../types';

/**
 * Reconstructed 1:1 from Metro Modules 1117, 2044 & 2051 (API_CONTRACTS_VERIFIED.json)
 */
export const studentService = {
  getYearStudyAndTerm: () => commonGet<YearTermResponse[]>(ENDPOINTS.COMMON.STUDENT_YEAR_AND_TERM),
  getWeeks: (namHoc: string, hocKy: string) =>
    commonGet<WeekResponse[]>(ENDPOINTS.COMMON.STUDENT_WEEK_SCHEDULE(namHoc, hocKy)),
  getAdminYears: () => commonGet(ENDPOINTS.COMMON.STUDENT_ADMIN_YEARS),
  getAdminWeeks: (year: string) => commonGet(ENDPOINTS.COMMON.STUDENT_ADMIN_WEEKS(year)),
  fetchStudentInformation: () => commonGet<StudentInfoResponse>(ENDPOINTS.STUDENT.INFO),
  fetchFormUpdateStudentInfo: () => commonGet(ENDPOINTS.STUDENT.INFO_UPDATE_FORM),
  updateStudentInfo: (payload: StudentInfoUpdateRequest) =>
    commonPost(ENDPOINTS.STUDENT.UPDATE_INFO, payload),
  fetchStudentProfilePicture: () => commonGet<string>(ENDPOINTS.STUDENT.AVATAR),
  fetchStudentStudyPrograms: () => commonGet(ENDPOINTS.STUDENT.STUDY_PROGRAMS),
  fetchStudentCoursesByStudyProgram: (studyProgramId: string) =>
    commonGet(ENDPOINTS.STUDENT.STUDY_PROGRAM_COURSES(studyProgramId)),
  fetchEquivalentCourses: () => commonGet(ENDPOINTS.STUDENT.EQUIVALENT_COURSES),
  fetchStudentSchedule: (namHoc: string, hocKy: string, tuan?: string) =>
    commonGet<CourseScheduleItem[]>(ENDPOINTS.STUDENT.DRAWING_SCHEDULES(namHoc, hocKy, tuan)),
  fetchDrawingStudentSchedules: (namHoc: string, hocKy: string, tuan?: string) =>
    commonGet<CourseScheduleItem[]>(
      ENDPOINTS.STUDENT.DRAWING_STUDENT_SCHEDULES(namHoc, hocKy, tuan)
    ),
  fetchStudentExamSchedules: (namHoc: string, hocKy: string) =>
    commonGet<ExamScheduleItem[]>(ENDPOINTS.STUDENT.EXAM_SCHEDULES(namHoc, hocKy)),
  fetchAcademicRecord: (ctdt = '', loai?: string) =>
    commonGet<TranscriptCourseItem[]>(ENDPOINTS.STUDENT.MARKS(ctdt, loai)),
  fetchMarkDetail: (id: string) => commonGet(ENDPOINTS.STUDENT.MARK_DETAIL(id)),
  fetchExtracurricularTraining: () => commonGet(ENDPOINTS.STUDENT.BEHAVIOR_SCORE_TOTAL),
  fetchAttendanceRecord: (namHoc: string, hocKy: string) =>
    commonGet(ENDPOINTS.STUDENT.ATTENDANCE_RECORD(namHoc, hocKy)),
  fetchCertificate: () => commonGet(ENDPOINTS.STUDENT.CERTIFICATES),
  fetchAcademicDecision: () => commonGet(ENDPOINTS.STUDENT.DECISIONS),
  fetchResidency: () => commonGet(ENDPOINTS.STUDENT.RESIDENCY),
  fetchEnrollmentResult: (namHoc: string, hocKy: string) =>
    commonGet(ENDPOINTS.STUDENT.ENROLLMENT_RESULT(namHoc, hocKy)),
  fetchInvoice: () => commonGet<InvoiceItem[]>(ENDPOINTS.STUDENT.INVOICE_ORDER_DETAIL),
  fetchTuitionFee: () => commonGet(ENDPOINTS.STUDENT.TUITION_FEE),
  fetchTuitionPolicy: () => commonGet(ENDPOINTS.STUDENT.TUITION_POLICY),
  fetchTuitionFeeExtension: () => commonGet(ENDPOINTS.STUDENT.TUITION_EXTENSION_LIST),
  fetchTuitionFeeExtensionPeriod: () => commonGet(ENDPOINTS.STUDENT.TUITION_EXTENSION_PERIOD),
  registTuitionFeeExtension: (formData: FormData) =>
    commonPost(ENDPOINTS.STUDENT.TUITION_EXTENSION_SAVE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        apiKey: ENV.API_KEY,
        clientId: ENV.CLIENT_ID,
      },
    }),
  deleteTuitionFeeExtension: (payload: TuitionFeeExtensionDeleteRequest) =>
    commonPost(ENDPOINTS.STUDENT.TUITION_EXTENSION_DELETE, payload),
  printTuitionExtensionDocument: (yearStudy: string, termId: string) =>
    commonGet(ENDPOINTS.STUDENT.TUITION_EXTENSION_PRINT(yearStudy, termId)),
  fetchStudentNotification: () => commonGet<NotificationItem[]>(ENDPOINTS.STUDENT.NOTIFICATIONS),
  fetchStudentNotificationDetail: (p1: string) =>
    commonGet<NotificationItem>(ENDPOINTS.STUDENT.NOTIFICATION_DETAIL(p1)),
  fetchCourseDiscussion: (namHoc: string, hocKy: string) =>
    commonGet(ENDPOINTS.STUDENT.COURSE_DISCUSSION_LIST(namHoc, hocKy)),
  fetchStudentDataDiscussion: (unitId: string) =>
    commonGet(ENDPOINTS.STUDENT.COURSE_DISCUSSIONS_BY_UNIT(unitId)),
  addStudentDataDiscussion: (payload: DiscussionInsertRequest) =>
    commonPost(ENDPOINTS.STUDENT.INSERT_DISCUSSION, payload),
  fetchConfirmingOrders: () => commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDERS),
  fetchStudentConfirmingOrderRegisted: () => commonGet(ENDPOINTS.STUDENT.STUDENT_CONFIRMING_ORDERS),
  fetchStudentConfirmingOrderRegistedUel: (payload: StudentConfirmingOrdersUelRequest) =>
    commonPost(ENDPOINTS.STUDENT.STUDENT_CONFIRMING_ORDERS, payload),
  registConfirmingOrder: (payload: ConfirmingOrderSubmitRequest) =>
    commonPost(ENDPOINTS.STUDENT.CONFIRMING_ORDER_SUBMIT_UPD, payload),
  registConfirmingOrderCtim: (payload: ConfirmingOrderCtimRequest) =>
    commonPost(ENDPOINTS.STUDENT.CONFIRMING_ORDER_SUBMIT_CTIM, payload),
  fetchConfirmingOrderCampus: () => commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDER_CAMPUS),
  fetchConfirmingOrderCampusHuflit: () =>
    commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDER_CAMPUS_HUFLIT),
  fetchConfirmingOrderReasons: (id: string) =>
    commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDER_REASONS(id)),
  fetchConfirmingOrderReasonsPnt: () => commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDER_REASONS_PNT),
  fetchConfirmingOrderObjects: (id: string) =>
    commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDER_OBJECTS(id)),
  removeConfirmationLetter: (id: string, isCtim = false) =>
    commonGet(ENDPOINTS.STUDENT.CONFIRMING_ORDER_DELETE(id, isCtim)),
  fetchAcademicTranscriptType: () => commonGet(ENDPOINTS.STUDENT.ACADEMIC_TRANSCRIPT_TYPES),
  fetchAcademicTranscriptCampus: () => commonGet(ENDPOINTS.STUDENT.ACADEMIC_TRANSCRIPT_CAMPUS),
  fetchAcademicTranscriptReasons: () => commonGet(ENDPOINTS.STUDENT.ACADEMIC_TRANSCRIPT_REASONS),
  fetchAcademicTranscriptRegisted: () => commonGet(ENDPOINTS.STUDENT.ACADEMIC_TRANSCRIPT_REGISTED),
  registAcademicTranscript: (payload: AcademicTranscriptSubmitRequest) =>
    commonPost(ENDPOINTS.STUDENT.ACADEMIC_TRANSCRIPT_REGIST, payload),
  removeAcademicTranscript: (id: string) =>
    commonGet(ENDPOINTS.STUDENT.ACADEMIC_TRANSCRIPT_DELETE_BY_ID(id)),
  fetchGraduationAssessment: () => commonGet(ENDPOINTS.STUDENT.GRADUATION_RESULT),
  fetchGraduationDiscussion: (params: GraduationFeedbackQueryParams) =>
    commonGet(ENDPOINTS.STUDENT.GRADUATION_FEEDBACK_GET, { params }),
  submitGraduationDiscussion: (payload: GraduationFeedbackRequest) =>
    commonPost(ENDPOINTS.STUDENT.GRADUATION_FEEDBACK_UPDATE, payload),
  fetchThongTinHoiDong: () => commonGet(ENDPOINTS.STUDENT.THONG_TIN_HOI_DONG),
  attendanceCheckinAsync: (payload: AttendanceCheckinRequest) =>
    commonAttendancePost(ENDPOINTS.ATTENDANCE.CHECKIN_ASYNC, payload),
};
