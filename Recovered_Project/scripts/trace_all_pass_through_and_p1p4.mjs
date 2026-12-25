import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUTPUT_JS = path.join(ROOT, 'Hermes_Source', 'output.js');
const SCRATCH_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\3ea4b0e7-6e6b-403a-984d-734f8fcbc2cc\\scratch';
const jsLines = fs.readFileSync(OUTPUT_JS, 'utf8').split(/\r?\n/);

// Extract module map
const modules = new Map();
const startPat = /^    r\d+ = function\(a0, a1, a2, a3, a4, a5, a6\) \{/;
const endPat = /^    \};$/;
const idPat = /^    r\d+ = (\d+);$/;

for (let i = 0; i < jsLines.length; i += 1) {
  if (startPat.test(jsLines[i])) {
    const start = i + 1;
    let j = i + 1;
    while (j < jsLines.length && !endPat.test(jsLines[j])) j += 1;
    const end = j + 1;
    let modId = null;
    for (let k = j + 1; k < Math.min(j + 12, jsLines.length); k += 1) {
      const m = idPat.exec(jsLines[k]);
      if (m) modId = Number(m[1]);
      if (startPat.test(jsLines[k])) break;
    }
    if (modId !== null) modules.set(modId, { id: modId, start, end });
    i = j;
  }
}

function getModuleText(id) {
  const m = modules.get(id);
  if (!m) return '';
  return jsLines.slice(m.start - 1, m.end).join('\n');
}

// 1. Inspect p1..p4 & ReqParam inside M2042, M2044, M2048
const serviceModIds = [2042, 2044, 2048];
let pReport = '=== SERVICE WRAPPERS WITH p1..p4 OR ReqParam OR POST BODY (M2042, M2044, M2048) ===\n\n';

for (const id of serviceModIds) {
  const m = modules.get(id);
  const lines = jsLines.slice(m.start - 1, m.end);
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    if (/\/\/ Original name:/.test(line)) {
      const fnName = line.split('Original name:')[1].trim();
      // Collect function body until matching indentation closure or next Original name
      let fnLines = [line];
      let k = idx + 1;
      while (k < lines.length && k < idx + 90) {
        if (/\/\/ Original name:/.test(lines[k]) && fnLines.length > 3) break;
        fnLines.push(lines[k]);
        k += 1;
      }
      const joined = fnLines.join('\n');
      if (
        /\bp[1-4]\b|ReqParam|p1|p2|p3|p4|UpdateStudent|AttendanceCheckinAsync|XoaGiaHanHocPhi|StudentConfirmingOrders|StudentRegistConfirm_upd|RegistAcademicTranscript_upd|CapNhatThongTin|CheckExitsRegist|RegistScheduleStudyUnit|RemoveScheduleStudyUnit|GetEmptyRooms|BorrowRoomSubmit|HuyBuoiBaoNghi|getDanhSachLopDuocPhanCong|getBuoiHocLopHocPhan|LuuBuoiBaoNghi|getPhongTrong|DangKyBaoDay|ResetPassword|ChangePassword|GetMarkByStudyUnitID|GetYearAndTermStudentById|GetStudyProgramByStudentId|StudentInfo|GetAllStudentScheduleByStudentID|GetAllMarkStudentByProgramID/.test(
          joined
        )
      ) {
        pReport += `--- M${id} L${m.start + idx}: ${fnName} ---\n${joined}\n\n`;
      }
    }
  }
}

fs.writeFileSync(path.join(SCRATCH_DIR, 'service_wrappers_detail.txt'), pReport, 'utf8');

// 2. Find callers of the pass-through wrapper functions in app modules (>= 2070)
const wrapperNames = [
  'updateStudentInfo',
  'attendanceCheckinAsync',
  'deleteTuitionFeeExtension',
  'fetchStudentConfirmingOrderRegisted_UEL',
  'registConfirmingOrder',
  'registConfirmingOrder_UKH',
  'registConfirmingOrder_HCMUTE',
  'registConfirmingOrder_CTIM',
  'registConfirmingOrder_PNT',
  'registConfirmingOrder_HUFLIT',
  'registConfirmingOrder_UEL',
  'registAcademicTranscript',
  'submitGraduationDiscussion',
  'validateRegistrationCourseClass',
  'validateRegistrationChangeCourseClass',
  'registerCourseClass',
  'registerChangeCourseClass',
  'unregisterCourseClass',
  'fetchProfessorEmptyRooms',
  'submitLecturerRequestRoom',
  'removeProfessforCancelClass',
  'fetchAssignedCourseClass',
  'fetchClassSessionByAssignedCourseClass',
  'submitCancelClassRegistration',
  'fetchAvailableRoomForMakupClass',
  'submitLecturerMakeupRegistration',
  'forgotPassword',
  'changePassword',
  'fetchMarkDetailByAdvisor',
  'fetchStudentAcademicRecordByAdvisor',
  'fetchStudentScheduleByAdvisor',
  'fetchStudentInfoByAdvisor',
  'fetchInstructorStudyProgramsForStudent',
];

let callerReport = '=== CALLERS OF PASS-THROUGH & p1..p4 WRAPPERS (M >= 2070) ===\n\n';
for (const wName of wrapperNames) {
  callerReport += `### Wrapper: ${wName}\n`;
  for (const [id, m] of modules.entries()) {
    if (id < 2070) continue;
    const lines = jsLines.slice(m.start - 1, m.end);
    for (let idx = 0; idx < lines.length; idx += 1) {
      if (lines[idx].includes(wName)) {
        const s = Math.max(0, idx - 35);
        const e = Math.min(lines.length, idx + 15);
        callerReport += `  [M${id} L${m.start + idx}]\n`;
        callerReport += lines
          .slice(s, e)
          .map((l, off) => `${m.start + s + off}: ${l}`)
          .join('\n');
        callerReport += '\n  ---\n';
      }
    }
  }
  callerReport += '\n';
}

fs.writeFileSync(path.join(SCRATCH_DIR, 'pass_through_callers.txt'), callerReport, 'utf8');
console.log('Wrote service_wrappers_detail.txt and pass_through_callers.txt');

