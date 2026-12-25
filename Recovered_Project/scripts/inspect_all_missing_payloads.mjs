import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\Admin\\Desktop\\APK_Source';
const SCRATCH_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\3ea4b0e7-6e6b-403a-984d-734f8fcbc2cc\\scratch';
const jsLines = fs.readFileSync(path.join(ROOT, 'Hermes_Source', 'output.js'), 'utf8').split(/\r?\n/);

const sections = [];

function dumpRange(title, s, e) {
  sections.push(`=== ${title} (L${s}-${e}) ===`);
  for (let i = s; i <= e && i <= jsLines.length; i += 1) {
    sections.push(`${i}: ${jsLines[i - 1]}`);
  }
  sections.push('');
}

// 1. M2044 ReqParam1..5 & p1..p4 & post wrappers
dumpRange('M2044 ReqParam & Regist (758458-759290)', 758458, 759050);
dumpRange('M2044 search/history/transcript/grad (759110-759840)', 759110, 759300);
dumpRange('M2044 transcript+grad post (759570-759845)', 759570, 759845);

// 2. M2044 registTuitionFeeExtension & registConfirmingOrder_*
dumpRange('M2044 registConfirmingOrder & tuitionExt (756995-757505)', 756995, 757505);
dumpRange('M2044 registTuitionFeeExtension (757870-758050)', 757870, 758050);

// 3. M2048 p1..p4 generators
dumpRange('M2048 fetchMarkDetailByAdvisor & StudyProgram (760870-761215)', 760870, 761215);
dumpRange('M2048 Advisor StudentInfo & Schedule & Record (761530-761775)', 761530, 761775);

// 4. Search ALL modules for specific function names that weren't in >=2070 or had short snippets
const searchTerms = [
  'fetchClassSessionByAssignedCourseClass',
  'submitCancelClassRegistration',
  'fetchAvailableRoomForMakupClass',
  'submitLecturerMakeupRegistration',
  'removeProfessforCancelClass',
  'fetchAssignedCourseClass',
  'submitLecturerRequestRoom',
  'fetchProfessorEmptyRooms',
  'validateRegistrationCourseClass',
  'validateRegistrationChangeCourseClass',
  'registerCourseClass',
  'registerChangeCourseClass',
  'unregisterCourseClass',
  'registTuitionFeeExtension',
  'submitGraduationDiscussion',
  'registAcademicTranscript',
  'forgotPassword',
  'changePassword',
  'fetchMarkDetailByAdvisor',
  'fetchStudentScheduleByAdvisor',
  'fetchStudentAcademicRecordByAdvisor',
  'fetchStudentInfoByAdvisor',
  'fetchInstructorStudyProgramsForStudent',
];

for (const term of searchTerms) {
  const pat = `['"]?${term}['"]?`;
  const hits = [];
  for (let i = 0; i < jsLines.length; i += 1) {
    if (jsLines[i].includes(term) && !jsLines[i].includes('Original name:')) {
      const lnum = i + 1;
      // skip M2042/M2044/M2048 exports themselves
      if (lnum >= 753829 && lnum <= 763285) continue;
      hits.push(lnum);
    }
  }
  sections.push(`=== CALLS TO ${term} (${hits.length} hits) ===`);
  for (const h of hits.slice(0, 6)) {
    const s = Math.max(1, h - 25);
    const e = Math.min(jsLines.length, h + 8);
    sections.push(`-- Hit L${h} --`);
    for (let k = s; k <= e; k += 1) {
      sections.push(`${k}: ${jsLines[k - 1]}`);
    }
  }
  sections.push('');
}

const outPath = path.join(SCRATCH_DIR, 'payloads_full_slices.txt');
fs.writeFileSync(outPath, sections.join('\n'), 'utf8');
console.log(`Wrote ${outPath}, lines=${sections.length}`);

