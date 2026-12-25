/**
 * Complete 1:1 API Endpoints Catalog verified by scripts/trace_api_contracts.mjs
 * against Hermes_Source/output.js (Modules 1117, 2042, 2044, 2048, 2050, 2051, 2449).
 */
export const ENDPOINTS = {
  AUTH: {
    AUTH_PSC: '/api/Authenticate/authpsc',
    AUTH_OFFICE: 'api/Authenticate/AuthOffice',
    AUTH_OFFICE_LOWER: 'api/authenticate/authOffice',
    AUTH_ADFS: 'api/Authenticate/AuthAdfs',
    AUTH_GOOGLE: 'api/Authenticate/AuthGoogle',
    AUTHENTICATE_SSO: '/api/Authenticate/AuthenticateSSO',
    LOGOUT_SSO: '/api/Authenticate/LogoutSSO',
    OFFICE_TOKEN: '/api/Authenticate/Office',
    GET_REFRESH_TOKEN: 'api/Authenticate/GetRefreshToken',
    GET_REFRESH_TOKEN_LEADING_SLASH: '/api/Authenticate/GetRefreshToken',
    RESET_PASSWORD: 'api/Authenticate/ResetPassword',
    CHANGE_PASSWORD: 'api/Authenticate/ChangePassword',
    AUTHENTICATE_PORTAL: 'api/Authen/AuthenticatePortal',
    DEVICE_UPSERT: '/api/Authenticate/FuncUpsertDeviceApi',
    DEVICE_DELETE: '/api/Authenticate/FuncDeleteDeviceApi',
    UPDATE_MESSAGE_STATUS: (id: string) =>
      `api/authenticate/UpdateStatusMessages?id=${encodeURIComponent(id)}`,
  },

  COMMON: {
    STUDENT_YEAR_AND_TERM: '/api/student/yearandterm',
    STUDENT_WEEK_SCHEDULE: (namHoc: string, hocKy: string) =>
      `/api/student/WeekSchedule?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}`,
    STUDENT_ADMIN_YEARS: '/api/student/getAllYearHanhChinh',
    STUDENT_ADMIN_WEEKS: (year: string) =>
      `/api/student/getAllWeekHanhChinh?Year=${encodeURIComponent(year)}`,
    PROFESSOR_YEAR_AND_TERM: '/api/professor/YearAndTerm',
    PROFESSOR_WEEK: '/api/professor/getWeek',
    PROFESSOR_STUDENT_YEAR_AND_TERM: '/api/professor/GetYearAndTermStudentById',
    PROFESSOR_ADMIN_YEARS: '/api/professor/getAllYearHanhChinh',
    PROFESSOR_ADMIN_WEEKS: (year: string) =>
      `/api/professor/getAllWeekHanhChinh?Year=${encodeURIComponent(year)}`,
  },

  STUDENT: {
    INFO: 'api/student/info',
    INFO_UPDATE_FORM: 'api/student/StudentInfoUpdate',
    UPDATE_INFO: 'api/student/UpdateStudent',
    AVATAR: 'api/student/GetAvatar',
    STUDY_PROGRAMS: '/api/student/getstudyprogram',
    STUDY_PROGRAM_COURSES: (studyProgramId: string) =>
      `/api/student/studyProgram?StudyProgramID=${encodeURIComponent(studyProgramId)}`,
    EQUIVALENT_COURSES: '/api/student/DanhSachHPTuongDuongSongNganh',
    DRAWING_SCHEDULES: (namHoc: string, hocKy: string, tuan?: string) =>
      `api/student/DrawingSchedules?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}${tuan ? `&tuan=${encodeURIComponent(tuan)}` : ''}`,
    DRAWING_STUDENT_SCHEDULES: (namHoc: string, hocKy: string, tuan?: string) =>
      `api/student/DrawingStudentSchedules?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}${tuan ? `&tuan=${encodeURIComponent(tuan)}` : ''}`,
    EXAM_SCHEDULES: (namHoc: string, hocKy: string) =>
      `/api/student/Exam?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}`,
    MARKS: (ctdt: string, loai?: string) =>
      `api/student/marks?ctdt=${encodeURIComponent(ctdt)}${loai ? `&loai=${encodeURIComponent(loai)}` : ''}`,
    MARK_DETAIL: (id: string) => `api/student/ShowMarkDetail?Id=${encodeURIComponent(id)}`,
    BEHAVIOR_SCORE_TOTAL: 'api/student/behaviorscoretotal',
    ATTENDANCE_RECORD: (namHoc: string, hocKy: string) =>
      `api/student/GetDiemDanhSinhVien?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}`,
    CERTIFICATES: 'api/student/ChungChiNgoaiNgu',
    DECISIONS: 'api/student/Decision',
    RESIDENCY: 'api/student/NoiNgoaiTruSV',
    ENROLLMENT_RESULT: (namHoc: string, hocKy: string) =>
      `api/student/XemKetQuaDangKyHP?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}`,
    INVOICE_ORDER_DETAIL: 'api/student/OrderDetail',
    TUITION_FEE: 'api/student/AccountFeeHocPhan',
    TUITION_POLICY: 'api/student/MienGiam',
    TUITION_EXTENSION_LIST: 'api/student/LayDanhSachGiaHanHocPhiDaDangKy',
    TUITION_EXTENSION_PERIOD: 'api/student/LayDotGiaHanHocPhi',
    TUITION_EXTENSION_SAVE: '/api/student/LuuGiaHanHocPhi',
    TUITION_EXTENSION_DELETE: 'api/student/XoaGiaHanHocPhi',
    TUITION_EXTENSION_PRINT: (yearStudy: string, termId: string) =>
      `/api/student/InDonGiaHanHocPhi?YearStudy=${encodeURIComponent(yearStudy)}&TermId=${encodeURIComponent(termId)}`,
    NOTIFICATIONS: 'api/student/GetMessagesByReceiverID',
    NOTIFICATION_DETAIL: (p1: string) =>
      `api/student/GetMessageDetailById?p1=${encodeURIComponent(p1)}`,
    COURSE_DISCUSSION_LIST: (namHoc: string, hocKy: string) =>
      `api/student/Comment?namhoc=${encodeURIComponent(namHoc)}&hocky=${encodeURIComponent(hocKy)}`,
    COURSE_DISCUSSIONS_BY_UNIT: (unitId: string) =>
      `api/student/GetDiscussions_Sel?ScheduleStudyUnitID=${encodeURIComponent(unitId)}`,
    INSERT_DISCUSSION: 'api/student/InsertComment',
    CONFIRMING_ORDERS: '/api/student/ConfirmingOrders',
    STUDENT_CONFIRMING_ORDERS: '/api/student/StudentConfirmingOrders',
    CONFIRMING_ORDER_SUBMIT_UPD: 'api/student/StudentRegistConfirm_upd',
    CONFIRMING_ORDER_SUBMIT_CTIM: 'api/student/GiayXacNhan_Submit',
    CONFIRMING_ORDER_DELETE: (id: string, isCtim = false) =>
      isCtim
        ? `api/student/GiayXacNhan_Del?Id=${encodeURIComponent(id)}`
        : `/api/student/ConfirmingOrdersDelete?ID=${encodeURIComponent(id)}`,
    CONFIRMING_ORDER_CAMPUS: '/api/student/GetCampusConfirmingOrder',
    CONFIRMING_ORDER_CAMPUS_HUFLIT: '/api/student/GetConfirmingOrderCampus',
    CONFIRMING_ORDER_REASONS: (id: string) =>
      `api/student/GetConfirmingOrderReasons?Id=${encodeURIComponent(id)}`,
    CONFIRMING_ORDER_REASONS_PNT: 'api/student/StudentConfirmingOrders_Reason',
    CONFIRMING_ORDER_OBJECTS: (id: string) =>
      `api/student/GetConfirmingOrderObjects?Id=${encodeURIComponent(id)}`,
    ACADEMIC_TRANSCRIPT_TYPES: 'api/student/GetAcademicTranscript',
    ACADEMIC_TRANSCRIPT_CAMPUS: 'api/student/GetAcademicTranscript_Campus',
    ACADEMIC_TRANSCRIPT_REASONS: 'api/student/GetAcademicTranscript_Reasons',
    ACADEMIC_TRANSCRIPT_REGISTED: 'api/student/GetAcademicTranscript_StudentRegist',
    ACADEMIC_TRANSCRIPT_REGIST: 'api/student/RegistAcademicTranscript_upd',
    ACADEMIC_TRANSCRIPT_DELETE_BY_ID: (id: string) =>
      `api/student/RegistAcademicTranscript_Del?Id=${encodeURIComponent(id)}`,
    GRADUATION_RESULT: '/api/student/Graduation_KetQuaXetTotNghiep',
    GRADUATION_FEEDBACK_GET: '/api/student/GetThongTinPhanHoiXetTotNghiep',
    GRADUATION_FEEDBACK_UPDATE: '/api/student/CapNhatThongTinPhanHoiXetTotNghiep',
    THONG_TIN_HOI_DONG: 'api/student/getThongTinHoiDong',
  },

  HEALTHCARE: {
    RECEPTION: 'api/student/LayThongTinTiepNhanBenh',
    UNDERLYING_CONDITION: 'api/student/LayThongTinBenhNen',
    MEDICAL_SUPPLY: 'api/student/LayThongTinCapVatTuYTe',
    EXAMINATION: 'api/student/LayThongTinKhamSucKhoe',
  },

  COURSE_REGISTRATION: {
    STUDY_PROGRAMS: 'api/Authen/GetAllStudyProgramRegist',
    STUDY_TYPES: 'api/Authen/GetAllStudyType',
    CREDIT_QUOTA: (studyProgramId: string) =>
      `api/Regist/GetRegistSemesterCreditQuota?StudyProgramID=${encodeURIComponent(studyProgramId)}`,
    CLASSES_ALLOW_REGIST: 'api/Regist/GetAllClassAllowRegist',
    SCHEDULE_UNITS_ALLOW_REGIST: 'api/Regist/GetAllScheduleUnitAllowRegist',
    CHECK_EXISTS_REGIST: (studyProgramId: string) =>
      `api/Regist/CheckExitsRegist?StudyProgramID=${encodeURIComponent(studyProgramId)}`,
    CHECK_EXISTS_REGIST_CHANGE: (turnId: string, studyProgramId?: string) =>
      `api/Regist/CheckExitsRegistChange?TurnID=${encodeURIComponent(turnId)}${studyProgramId ? `&StudyProgramID=${encodeURIComponent(studyProgramId)}` : ''}`,
    REGIST_SCHEDULE_UNIT: (
      turnId: string,
      action: 'REGIST' | 'CHANGE',
      studyProgramId: string,
      registType?: string
    ) =>
      `api/Regist/RegistScheduleStudyUnit?TurnID=${encodeURIComponent(turnId)}&Action=${action}&StudyProgramID=${encodeURIComponent(studyProgramId)}${registType ? `&RegistType=${encodeURIComponent(registType)}` : ''}`,
    CLASSES_REGISTED: 'api/Regist/GetAllClassRegisted',
    REMOVE_SCHEDULE_UNIT: (turnId: string, studyProgramId?: string) =>
      `api/Regist/RemoveScheduleStudyUnit?TurnID=${encodeURIComponent(turnId)}${studyProgramId ? `&StudyProgramID=${encodeURIComponent(studyProgramId)}` : ''}`,
    EQUIVALENT_ALL: 'api/Equivalent/GetAllEquivalent',
    SEARCH_SCHEDULE_UNITS: 'api/Schedule/GetAllScheduleStudyUnit',
    YEAR_SEMESTER: 'api/Schedule/GetAllYearStudyAndTerm',
    HISTORY: 'api/Regist/GetAllHistory',
  },

  PROFESSOR: {
    PERSONAL_INFO: 'api/professor/getPersonalInfomation',
    TEACHING_SCHEDULE: '/api/professor/getTKBNamHocKyTuan',
    EXAM_PROCTORING: '/api/professor/SchedulesExam',
    SCHEDULES_REGIST: '/api/professor/SchedulesRegist',
    TEACHING_HOURS: '/api/professor/TongHopGioGiangDay',
    TEACHING_HOURS_DETAIL: '/api/professor/TongHopGioGiangDayChiTiet',
    NOTIFICATIONS: 'api/professor/GetMessagesByReceiverID',
    NOTIFICATION_DETAIL: (p1: string) =>
      `/api/professor/GetMessageDetailById?p1=${encodeURIComponent(p1)}`,
    MARK_BY_STUDY_UNIT: 'api/professor/GetMarkByStudyUnitID',
    TEACHING_CLASSES: '/api/professor/SchedulesStudyUnit',
    TEACHING_CLASS_DATES: '/api/professor/SchedulesStudyUnitDetail',
    STUDENTS_IN_STUDY_UNIT: '/api/professor/getStudentInScheduleStudyUnit',
    SUBMIT_ATTENDANCE: '/api/professor/SubmitDiemDanhSinhVien',
    LOAD_SYNCED_ATTENDANCE: 'api/professor/LoadDuLieuDiemDanhDaDongBo',
    ADVISOR_STUDENT_STUDY_PROGRAMS: '/api/professor/GetStudyProgramByStudentId',
    ADVISOR_CLASSES: '/api/professor/GetClassStudentCVHT',
    ADVISOR_CLASS_STUDENTS: '/api/professor/GetStudentInClassCVHT',
    ADVISOR_ACADEMIC_STATS: '/api/professor/GetThongKeHocTap',
    ADVISOR_BEHAVIOR_SCORE: '/api/professor/GetStudentBehaviorScore',
    ADVISOR_TRAINING_RESULTS: '/api/professor/GetStudentsResultTrainingCVHT',
    ADVISOR_STUDENT_INFO: 'api/professor/StudentInfo',
    ADVISOR_STUDENT_SCHEDULE: '/api/professor/GetAllStudentScheduleByStudentID',
    ADVISOR_STUDENT_MARKS: '/api/professor/GetAllMarkStudentByProgramID',
    CAMPUS_AND_BUILDING: '/api/professor/GetCampusAndBuilding',
    EMPTY_ROOMS: '/api/professor/GetEmptyRooms',
    ROOM_BORROW_REGISTED: '/api/professor/GetRoomBorrowRegisted',
    ROOM_BORROW_SUBMIT: 'api/professor/BorrowRoomSubmit',
    ROOM_BORROW_DELETE: (id: string) =>
      `api/professor/BorrowRoomDel?Id=${encodeURIComponent(id)}`,
    DISCUSSIONS_BY_UNIT: (unitId: string) =>
      `api/professor/GetDiscussions_Sel?ScheduleStudyUnitID=${encodeURIComponent(unitId)}`,
    INSERT_DISCUSSION: 'api/professor/InsertComment',
    CANCEL_MAKEUP_STATUS_DICT: 'api/professor/GetDanhMucTinhTrangBNBB',
    CANCEL_REASONS: 'api/professor/GetLyDoBaoNghi',
    CANCEL_CLASS_LIST: 'api/professor/getDanhSachCacBuoiGVBaoNghi',
    CANCEL_CLASS_SAVE: 'api/professor/LuuBuoiBaoNghi',
    CANCEL_CLASS_REMOVE: 'api/professor/HuyBuoiBaoNghi',
    ASSIGNED_COURSE_CLASSES: 'api/professor/getDanhSachLopDuocPhanCong',
    ASSIGNED_CLASS_SESSIONS: 'api/professor/getBuoiHocLopHocPhan',
    MAKEUP_LIST: 'api/professor/getDanhSachCacBuoiGVDaDangKyDayBu',
    MAKEUP_FORM_INFO: 'api/professor/getThongTinFormDangKyBaoBu',
    MAKEUP_EMPTY_ROOMS: 'api/professor/getPhongTrong',
    MAKEUP_ASSIGNED_ROOMS: 'api/professor/getDanhSachCacBuoiGVDuocCapPhong',
    MAKEUP_SUBMIT: 'api/professor/DangKyBaoDay',
    MAKEUP_REMOVE: 'api/professor/HuyBuoiDayBu',
  },

  ATTENDANCE: {
    CHECKIN_ASYNC: '/api/Attendance/AttendanceCheckinAsync',
    GET_CACHE_ATTENDANCE: '/api/Attendance/GetCacheAttendance',
    GET_ALL_CAMPUS_CLIENT: '/api/Attendance/GetAllCampusClient',
    QR_GENERATOR: '/api/Attendance/QrGenerator',
    SIGNALR_HUB: '/hubs/attendance',
  },

  ADMISSION: {
    GET_ALL_QR: '/api/Student/GetAllQRByStudent',
    NOTIFICATIONS: '/api/Student/GetAllMessageByStudentId',
    NOTIFICATION_DETAIL: (messageId: string) =>
      `/api/Student/GetMessageDetailByMessageID?MessageID=${encodeURIComponent(messageId)}`,
    DOWNLOAD_STUDENT_INFO: '/api/student/DownloadThongTinSinhVien?Type=THONGTINSINHVIEN',
    DOWNLOAD_STUDENT_PROFILE: '/api/student/DownloadThongTinSinhVien?Type=LYLICHSINHVIEN',
  },
} as const;
