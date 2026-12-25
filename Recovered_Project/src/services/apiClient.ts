import { mainApiClient } from '../api';
import type {
  AttendanceStudentItem,
  CourseScheduleItem,
  ExamScheduleItem,
  InvoiceItem,
  NotificationItem,
  QRCodeItem,
  TeachingCourseItem,
  TranscriptCourseItem,
} from '../types';
import { admissionService } from './admissionService';
import { lecturerService } from './lecturerService';
import { studentService } from './studentService';

export const apiClient = mainApiClient;

export async function fetchMockSchedule(): Promise<CourseScheduleItem[]> {
  return studentService.fetchStudentSchedule('2025-2026', 'HK1');
}

export async function fetchMockExamSchedule(): Promise<ExamScheduleItem[]> {
  return studentService.fetchStudentExamSchedules('2025-2026', 'HK1');
}

export async function fetchMockTranscript(): Promise<TranscriptCourseItem[]> {
  return studentService.fetchAcademicRecord('DEFAULT');
}

export async function fetchMockInvoices(): Promise<InvoiceItem[]> {
  return studentService.fetchInvoice();
}

export async function fetchMockQRCodes(invoiceId?: string): Promise<QRCodeItem[]> {
  const items = await admissionService.getAdmissionPaymentQRs();
  if (invoiceId && items.length > 0) {
    return items.map((item, idx) => (idx === 0 ? { ...item, id: invoiceId } : item));
  }
  return items;
}

export async function fetchMockNotifications(): Promise<NotificationItem[]> {
  return studentService.fetchStudentNotification();
}

export async function fetchMockTeachingCourses(): Promise<TeachingCourseItem[]> {
  return lecturerService.fetchTeachingCourse({ YearStudy: '2025-2026', TermId: 'HK1' });
}

export async function fetchMockAttendanceStudents(): Promise<AttendanceStudentItem[]> {
  return lecturerService.fetchStudentAttendanceByTeachingDateByClass({
    WeekScheduleID: '251MOBI3301_01',
  });
}
