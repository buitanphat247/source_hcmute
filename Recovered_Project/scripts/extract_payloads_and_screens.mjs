import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUTPUT_JS = path.join(ROOT, 'Hermes_Source', 'output.js');
const SCRATCH_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\3ea4b0e7-6e6b-403a-984d-734f8fcbc2cc\\scratch';
fs.mkdirSync(SCRATCH_DIR, { recursive: true });

const jsLines = fs.readFileSync(OUTPUT_JS, 'utf8').split(/\r?\n/);

const modules = new Map();
const startPat = /^    r\d+ = function\(a0, a1, a2, a3, a4, a5, a6\) \{/;
const endPat = /^    \};$/;
const idPat = /^    r\d+ = (\d+);$/;
const arrPat = /^    r\d+ = \[([\d, ]+)\];$/;

for (let i = 0; i < jsLines.length; i += 1) {
  if (startPat.test(jsLines[i])) {
    const start = i + 1;
    let j = i + 1;
    while (j < jsLines.length && !endPat.test(jsLines[j])) {
      j += 1;
    }
    const end = j + 1;
    let modId = null;
    let deps = [];
    for (let k = j + 1; k < Math.min(j + 12, jsLines.length); k += 1) {
      const m = idPat.exec(jsLines[k]);
      if (m) modId = Number(m[1]);
      const ma = arrPat.exec(jsLines[k]);
      if (ma) {
        deps = ma[1].split(',').map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n));
      }
      if (startPat.test(jsLines[k])) break;
    }
    if (modId !== null) {
      modules.set(modId, {
        id: modId,
        start,
        end,
        lines: end - start + 1,
        deps,
      });
    }
    i = j;
  }
}

const targetIds = new Set([
  1119, 1120, 1126, 1660, 1665, 1669,
  2041, 2042, 2044, 2046, 2048, 2050,
  2077, 2086, 2087, 2114, 2117,
  2142, 2146, 2148, 2149, 2162, 2171, 2175, 2181, 2183, 2184, 2186,
  2212, 2230, 2238, 2245, 2247, 2249, 2266, 2274, 2284,
  2306, 2311, 2318, 2320, 2321, 2324, 2326, 2327, 2328, 2331,
  2401, 2486,
]);
for (let id = 2334; id <= 2398; id += 1) targetIds.add(id);

const searchApiNames = [
  'UpdateStudent',
  'AttendanceCheckinAsync',
  'XoaGiaHanHocPhi',
  'StudentConfirmingOrders',
  'StudentRegistConfirm_upd',
  'RegistAcademicTranscript_upd',
  'CapNhatThongTinPhanHoiXetTotNghiep',
  'CheckExitsRegist',
  'CheckExitsRegistChange',
  'RegistScheduleStudyUnit',
  'RemoveScheduleStudyUnit',
  'GetEmptyRooms',
  'BorrowRoomSubmit',
  'HuyBuoiBaoNghi',
  'getDanhSachLopDuocPhanCong',
  'getBuoiHocLopHocPhan',
  'LuuBuoiBaoNghi',
  'getPhongTrong',
  'DangKyBaoDay',
  'ResetPassword',
  'ChangePassword',
  'GetMarkByStudyUnitID',
  'GetYearAndTermStudentById',
  'GetStudyProgramByStudentId',
  'StudentInfo',
  'GetAllStudentScheduleByStudentID',
  'GetAllMarkStudentByProgramID',
  'hasTenantCapability',
  '/hubs/attendance',
];

// Find every module referencing any of the searchApiNames
const apiCallers = {};
for (const name of searchApiNames) apiCallers[name] = [];

for (const [id, info] of modules.entries()) {
  if (id < 1600) continue; // app & local feature modules
  const slice = jsLines.slice(info.start - 1, info.end).join('\n');
  for (const name of searchApiNames) {
    if (slice.includes(name)) {
      apiCallers[name].push(id);
      targetIds.add(id);
    }
  }
}

function analyzeModule(id) {
  const info = modules.get(id);
  if (!info) return null;
  const textLines = jsLines.slice(info.start - 1, info.end);
  const text = textLines.join('\n');

  const origNames = [...new Set([...text.matchAll(/\/\/ Original name: ([A-Za-z0-9_$]+)/g)].map((m) => m[1]))];
  const strings = [...new Set([...text.matchAll(/'([^'\n\\]{1,140})'/g)].map((m) => m[1]))];
  const propWrites = [...new Set([...text.matchAll(/\.([A-Za-z0-9_$]+)\s*=/g)].map((m) => m[1]))]
    .filter((p) => !['exports', 'prototype', '__esModule', 'default'].includes(p));
  const propReads = [...new Set([...text.matchAll(/\.([A-Za-z0-9_$]+)/g)].map((m) => m[1]))]
    .filter((p) => /^[A-Z]/.test(p) || /^(id|code|message|data|result|token|status|type|url|params|headers|body|p1|p2|p3|p4|ReqParam)/.test(p));
  const navigateTargets = [...new Set([...text.matchAll(/['"]([A-Za-z0-9_]+(?:Screen|Modal|Tab|Stack))['"]/g)].map((m) => m[1]))];
  const endpointRefs = strings.filter((s) => s.includes('api/') || s.startsWith('/api') || s.includes('hubs/'));
  const tenantCaps = [...new Set([...text.matchAll(/['"]([a-z0-9_.-]+)['"][^\n]*hasTenantCapability|hasTenantCapability[^\n]*['"]([a-z0-9_.-]+)['"]/g)].flatMap((m) => [m[1], m[2]].filter(Boolean)))];

  return {
    id: info.id,
    start: info.start,
    end: info.end,
    lines: info.lines,
    deps: info.deps,
    origNames,
    navigateTargets,
    endpointRefs,
    tenantCaps,
    propWrites: propWrites.slice(0, 120),
    propReads: propReads.slice(0, 120),
    strings: strings.slice(0, 200),
  };
}

const decodedModules = {};
for (const id of [...targetIds].sort((a, b) => a - b)) {
  const res = analyzeModule(id);
  if (res) decodedModules[`M${id}`] = res;
}

const outJsonPath = path.join(SCRATCH_DIR, 'decoded_details.json');
fs.writeFileSync(
  outJsonPath,
  JSON.stringify({ apiCallers, moduleCount: Object.keys(decodedModules).length, modules: decodedModules }, null, 2),
  'utf8'
);

console.log(`Analyzed ${Object.keys(decodedModules).length} modules -> ${outJsonPath}`);
console.log('API Callers summary:');
for (const [name, ids] of Object.entries(apiCallers)) {
  console.log(`  ${name}: ${ids.map((x) => `M${x}`).join(', ')}`);
}

