import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUTPUT_JS = path.join(ROOT, 'Hermes_Source', 'output.js');
const SCRATCH_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\3ea4b0e7-6e6b-403a-984d-734f8fcbc2cc\\scratch';
const jsLines = fs.readFileSync(OUTPUT_JS, 'utf8').split(/\r?\n/);

// Find module boundaries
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

function scanWrapperDefs(modId) {
  const m = modules.get(modId);
  const lines = jsLines.slice(m.start - 1, m.end);
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const l = lines[i];
    if (/Original name:/.test(l) && !/\?anon_0_/.test(l)) {
      // look back 45 lines for the generator * or inner body
      const s = Math.max(0, i - 50);
      const block = lines.slice(s, i + 1).join('\n');
      const urls = [...new Set([...block.matchAll(/'([^']*(?:api\/|Authen)[^']*)'/g)].map((x) => x[1]))];
      const keys = [...new Set([...block.matchAll(/\['([A-Za-z0-9_]+)'\]\s*=/g)].map((x) => x[1]))];
      const argsMatch = block.match(/function\*?\s*\(([^)]*)\)/);
      const methodMatch = block.match(/\.(common\w+)/);
      const orig = l.split('Original name:')[1].trim();
      out.push({
        fn: orig,
        line: m.start + i,
        method: methodMatch ? methodMatch[1] : null,
        args: argsMatch ? argsMatch[1] : '',
        urls,
        keys,
      });
    }
  }
  return out;
}

const m2042 = scanWrapperDefs(2042);
const m2044 = scanWrapperDefs(2044);
const m2048 = scanWrapperDefs(2048);

// Find all callers in M >= 2070 for our target functions & also search exact keys constructed near them
const targetCallers = [
  'forgotPassword',
  'changePassword',
  'updateStudentInfo',
  'attendanceCheckinAsync',
  'deleteTuitionFeeExtension',
  'registTuitionFeeExtension',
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
  'fetchCourseRegistrationCourse',
  'fetchCourseRegistrationCourseClass',
  'fetchCourseRegistrationResult',
  'fetchProfessorEmptyRooms',
  'submitLecturerRequestRoom',
  'removeProfessforCancelClass',
  'fetchAssignedCourseClass',
  'fetchClassSessionByAssignedCourseClass',
  'submitCancelClassRegistration',
  'fetchAvailableRoomForMakupClass',
  'submitLecturerMakeupRegistration',
  'fetchMarkDetail',
  'fetchMarkDetailByAdvisor',
  'fetchAcademicRecord',
  'fetchAcademicRecordByAdvisor',
  'fetchStudentStudyPrograms',
  'fetchInstructorStudyProgramsForStudent',
  'fetchStudentInformation',
  'fetchStudentInfoByAdvisor',
  'fetchStudentSchedule',
  'fetchStudentScheduleByAdvisor',
  'fetchStudentAcademicRecordByAdvisor',
  'printDocument',
  'fetchThongTinHoiDong',
  'removeConfirmationLetter',
  'removeAcademicTranscript',
  'removeLecturerMakeupRequest',
  'removeProfessorRequestedRoom',
];

const callerFindings = {};
for (const fn of targetCallers) callerFindings[fn] = [];

for (const [modId, m] of modules.entries()) {
  if (modId < 2070) continue;
  const lines = jsLines.slice(m.start - 1, m.end);
  for (let i = 0; i < lines.length; i += 1) {
    for (const fn of targetCallers) {
      if (lines[i].includes(`.${fn}`) || lines[i].includes(`['${fn}']`)) {
        const s = Math.max(0, i - 30);
        const e = Math.min(lines.length, i + 10);
        const snippet = lines.slice(s, e).join('\n');
        const keysWritten = [...new Set([...snippet.matchAll(/r\d+\['([A-Za-z0-9_]+)'\]\s*=/g)].map((x) => x[1]))];
        const strings = [...new Set([...snippet.matchAll(/'([^'\n\\]{1,80})'/g)].map((x) => x[1]))];
        callerFindings[fn].push({
          module: `M${modId}`,
          line: m.start + i,
          keysWritten,
          strings: strings.filter((st) => st !== fn),
        });
      }
    }
  }
}

fs.writeFileSync(
  path.join(SCRATCH_DIR, 'decoded_wrappers_and_callers.json'),
  JSON.stringify({ m2042, m2044, m2048, callerFindings }, null, 2),
  'utf8'
);
console.log('Wrote decoded_wrappers_and_callers.json');

