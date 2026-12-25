import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ENDPOINTS } from './endpoints';

/**
 * Local offline mock/replay router enabled ONLY when ENV.USE_MOCK_SERVER === true.
 * Allows full end-to-end execution of Screen -> Hook -> Service -> API Client -> Endpoint
 * without requiring live university credentials or internal network access.
 */
function buildMockPayload(url: string, data?: unknown): unknown {
  const path = url.split('?')[0];

  if (path === ENDPOINTS.AUTH.AUTH_PSC || path.includes('/api/Authenticate/Auth') || path === ENDPOINTS.AUTH.AUTHENTICATE_SSO) {
    const body = (typeof data === 'string' ? JSON.parse(data) : data) as { UserName?: string } | undefined;
    const username = body?.UserName || 'DEMO-USER';
    const isLecturer = username.toUpperCase().startsWith('GV');
    return {
      Token: 'mock-session-token-offline',
      RefreshToken: 'mock-refresh-token-offline',
      Role: isLecturer ? 'GV' : 'SV',
      UserID: username,
      FullName: isLecturer ? 'Giảng viên (Demo)' : 'Sinh viên (Demo)',
    };
  }

  if (path === ENDPOINTS.AUTH.GET_REFRESH_TOKEN) {
    return { Token: 'mock-refreshed-token-offline' };
  }

  if (path === ENDPOINTS.COMMON.STUDENT_YEAR_AND_TERM || path === ENDPOINTS.COMMON.PROFESSOR_YEAR_AND_TERM) {
    return [{ YearStudy: '2025-2026', TermID: 'HK1', IsCurrent: true, IsDefault: true }];
  }

  if (path.includes('DrawingSchedules') || path.includes('DrawingStudentSchedules') || path.includes('getTKBNamHocKyTuan')) {
    return [
      {
        courseCode: 'MOBI3301',
        courseName: 'Phát triển ứng dụng di động (Mock)',
        DayOfWeek: 'Thứ 2',
        PeriodID: 'Tiết 1 - 3',
        beginTime: '07:00',
        room: 'A2-301',
        buildingName: 'Khu A',
        campusName: 'Cơ sở chính',
        lecturer: 'GV. Demo 01',
      },
      {
        courseCode: 'SEEN4202',
        courseName: 'Kiến trúc phần mềm (Mock)',
        DayOfWeek: 'Thứ 4',
        PeriodID: 'Tiết 4 - 6',
        beginTime: '09:40',
        room: 'E1-204',
        buildingName: 'Tòa E1',
        campusName: 'Cơ sở chính',
        lecturer: 'GV. Demo 02',
      },
    ];
  }

  if (path.includes('/api/student/Exam') || path.includes('/api/professor/SchedulesExam')) {
    return [
      {
        CurriculumID: 'MOBI3301',
        CurriculumName: 'Phát triển ứng dụng di động (Mock)',
        NgayThi: '2026-01-15',
        GioThi: '07:30',
        PhongThi: 'A3-102',
        DiaDiem: 'Cơ sở chính',
        LanThi: 'Lần 1',
        Year_Term: '2025-2026 / HK1',
      },
    ];
  }

  if (path.includes('api/student/marks') || path.includes('GetAllMarkStudentByProgramID')) {
    return [
      {
        id: '1',
        term: 'HK1 (2025-2026)',
        courseCode: 'MOBI3301',
        courseName: 'Phát triển ứng dụng di động (Mock)',
        credits: 3,
        score10: 8.5,
        score4: 3.7,
        gradeLetter: 'A',
      },
      {
        id: '2',
        term: 'HK1 (2025-2026)',
        courseCode: 'SEEN4202',
        courseName: 'Kiến trúc phần mềm (Mock)',
        credits: 3,
        score10: 7.8,
        score4: 3.2,
        gradeLetter: 'B+',
      },
    ];
  }

  if (path.includes('OrderDetail') || path.includes('AccountFeeHocPhan')) {
    return [
      {
        SoHoaDon: 'HD-DEMO-001',
        NoiDungThu: 'Học phí HK1 2025-2026 (Mock)',
        Year_Term: '2025-2026 / HK1',
        amount: 8500000,
        status: 'unpaid',
      },
      {
        SoHoaDon: 'HD-DEMO-002',
        NoiDungThu: 'Bảo hiểm y tế (Mock)',
        Year_Term: '2025-2026 / HK1',
        amount: 680000,
        status: 'paid',
      },
    ];
  }

  if (path.includes('GetAllQRByStudent')) {
    return [
      {
        id: 'HD-DEMO-001',
        description: 'Thanh toán học phí HK1 (Mock QR)',
        amount: 8500000,
        qrPayload: 'MOCK-QR-EBILLS-HCMUTE-DEMO-001',
      },
    ];
  }

  if (path.includes('GetMessagesByReceiverID') || path.includes('GetAllMessageByStudentId')) {
    return [
      {
        id: 'notif-1',
        MessageSubject: 'Thông báo lịch thi học kỳ (Mock)',
        SenderID: 'PDT',
        SenderName: 'Phòng Đào Tạo',
        CreationDate: '2026-12-25',
        IsRead: false,
        Content: 'Nội dung thông báo mô phỏng kiểm thử luồng Notification -> NotificationDetail.',
      },
    ];
  }

  if (path.includes('TongHopGioGiangDay') || path.includes('SchedulesStudyUnit')) {
    return [
      {
        ScheduleStudyUnitID: '251MOBI3301_01',
        CurriculumName: 'Phát triển ứng dụng di động (Mock)',
        Year_Term: '2025-2026 / HK1',
        studentCount: 45,
        room: 'A2-301',
      },
    ];
  }

  if (path.includes('getStudentInScheduleStudyUnit') || path.includes('LoadDuLieuDiemDanhDaDongBo')) {
    return [
      { studentId: 'DEMO001', fullName: 'Nguyễn Văn A (Mock)', status: 'SYNCED', checkedInAt: '07:05:12' },
      { studentId: 'DEMO002', fullName: 'Trần Thị B (Mock)', status: 'PENDING' },
    ];
  }

  if (path.includes('GetAllCampusClient')) {
    return [{ CampusID: 'CS1', CampusName: 'Cơ sở chính (Mock)', Address: '01 Võ Văn Ngân, TP. Thủ Đức' }];
  }

  return { ok: true, endpoint: path, mock: true };
}

export const localMockAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
  const payload = buildMockPayload(config.url || '', config.data);
  return {
    data: payload,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
};

