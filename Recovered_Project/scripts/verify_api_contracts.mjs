import fs from 'node:fs';
import path from 'node:path';

const PROJ = path.resolve(import.meta.dirname, '..');
const ROOT = path.resolve(PROJ, '..');
const verifiedCandidates = [
  path.join(ROOT, 'Reports', 'API_CONTRACTS_VERIFIED.json'),
  path.join(ROOT, 'API_CONTRACTS_VERIFIED.json'),
];
const VERIFIED_JSON = verifiedCandidates.find((p) => fs.existsSync(p)) || verifiedCandidates[0];
const ENDPOINTS_TS = path.join(PROJ, 'src', 'api', 'endpoints.ts');
const REQUEST_TYPES_TS = path.join(PROJ, 'src', 'types', 'request.types.ts');
const SERVICES_DIR = path.join(PROJ, 'src', 'services');

const verified = JSON.parse(fs.readFileSync(VERIFIED_JSON, 'utf8'));
const endpointsSrc = fs.readFileSync(ENDPOINTS_TS, 'utf8');
const requestTypesSrc = fs.readFileSync(REQUEST_TYPES_TS, 'utf8');
const servicesSrc = fs
  .readdirSync(SERVICES_DIR)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => fs.readFileSync(path.join(SERVICES_DIR, f), 'utf8'))
  .join('\n');

const failures = [];

// 1. Check 0 unknown methods or empty endpoints
for (const c of verified.contracts) {
  if (!c.http_method || c.http_method === 'UNKNOWN') {
    failures.push(`Unknown HTTP method for ${c.function_name}`);
  }
  if (!c.endpoints || c.endpoints.length === 0) {
    failures.push(`Missing endpoint for ${c.function_name}`);
  }
}

// 2. Check all critical case-sensitive keys appear in request.types.ts or endpoints.ts or services
const REQUIRED_CASE_KEYS = [
  'UserName',
  'Password',
  'username',
  'password',
  'Token',
  'IdToken',
  'code',
  'originUrlRedirect',
  'codeVerifier',
  'DeviceId',
  'DeviceToken',
  'YearStudy',
  'TermId',
  'TermID',
  'WeekScheduleID',
  'weekScheduleID',
  'lHPID',
  'ngayGiang',
  'time',
  'campusId',
  'lst',
  'comment',
  'ngaygiang',
  'ReqParam1',
  'ReqParam2',
  'ReqParam3',
  'ReqParam4',
  'ReqParam5',
  'ScheduleID',
  'NoiDung',
  'NguoiGui',
  'p1',
  'p2',
  'p3',
  'p4',
];

const combinedCode = `${endpointsSrc}\n${requestTypesSrc}\n${servicesSrc}`;
for (const k of REQUIRED_CASE_KEYS) {
  if (!combinedCode.includes(k)) {
    failures.push(`Missing exact case-sensitive key: ${k}`);
  }
}

// 3. Verify every base endpoint path (before '?') from verified contracts exists in endpoints.ts
const missingEndpoints = [];
for (const c of verified.contracts) {
  for (const ep of c.endpoints) {
    const clean = ep.split('?')[0].replace(/^\//, '');
    if (clean === 'api/Authenticate/') {
      continue;
    }
    if (!endpointsSrc.includes(clean)) {
      missingEndpoints.push(`${c.function_name} -> ${ep}`);
    }
  }
}
if (missingEndpoints.length > 0) {
  failures.push(`Unmapped endpoints in endpoints.ts: ${missingEndpoints.join('; ')}`);
}

console.log(
  `Verified ${verified.contracts.length} API contracts against endpoints.ts, request.types.ts, and services/*.ts. Failures: ${failures.length}`
);
if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

