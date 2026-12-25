import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUTPUT_JS = path.join(ROOT, 'Hermes_Source', 'output.js');
const ENDPOINTS_TS = path.join(ROOT, 'Recovered_Project', 'src', 'api', 'endpoints.ts');
const OUT_JSON = path.join(ROOT, 'API_CONTRACTS_VERIFIED.json');

const jsLines = fs.readFileSync(OUTPUT_JS, 'utf8').split(/\r?\n/);

const modules = new Map();
const startPat = /^    r\d+ = function\(a0, a1, a2, a3, a4, a5, a6\) \{/;
const endPat = /^    \};$/;
const idPat = /^    r\d+ = (\d+);$/;

for (let i = 0; i < jsLines.length; i += 1) {
  if (startPat.test(jsLines[i])) {
    const start = i + 1;
    let j = i + 1;
    while (j < jsLines.length && !endPat.test(jsLines[j])) {
      j += 1;
    }
    const end = j + 1;
    let modId = null;
    for (let k = j + 1; k < Math.min(j + 12, jsLines.length); k += 1) {
      const m = idPat.exec(jsLines[k]);
      if (m) {
        modId = Number(m[1]);
        break;
      }
      if (startPat.test(jsLines[k])) {
        break;
      }
    }
    if (modId !== null) {
      modules.set(modId, { id: modId, start, end });
    }
    i = j;
  }
}

const apiModules = [1117, 2042, 2044, 2048, 2050, 2051, 2449];
const moduleTextCache = new Map();
for (const [mid, info] of modules.entries()) {
  moduleTextCache.set(mid, jsLines.slice(info.start - 1, info.end).join('\n'));
}

const WRAPPER_TO_HTTP = {
  commonGet: { method: 'GET', baseUrlVar: 'ENV.API_ENDPOINT', client: 'mainApiClient' },
  commonPost: { method: 'POST', baseUrlVar: 'ENV.API_ENDPOINT', client: 'mainApiClient' },
  commonPut: { method: 'PUT', baseUrlVar: 'ENV.API_ENDPOINT', client: 'mainApiClient' },
  commonDelete: { method: 'DELETE', baseUrlVar: 'ENV.API_ENDPOINT', client: 'mainApiClient' },
  commonCourseRegistrationGet: {
    method: 'GET',
    baseUrlVar: 'ENV.COURSE_REGISTRATION_API_ENDPOINT',
    client: 'courseRegistrationApiClient',
  },
  commonCourseRegistrationPost: {
    method: 'POST',
    baseUrlVar: 'ENV.COURSE_REGISTRATION_API_ENDPOINT',
    client: 'courseRegistrationApiClient',
  },
  commonCourseRegistrationPut: {
    method: 'PUT',
    baseUrlVar: 'ENV.COURSE_REGISTRATION_API_ENDPOINT',
    client: 'courseRegistrationApiClient',
  },
  commonCourseRegistrationDelete: {
    method: 'DELETE',
    baseUrlVar: 'ENV.COURSE_REGISTRATION_API_ENDPOINT',
    client: 'courseRegistrationApiClient',
  },
  post: { method: 'POST', baseUrlVar: 'ENV.API_ENDPOINT', client: 'AxiosRefreshTokenInstance' },
  get: { method: 'GET', baseUrlVar: 'ENV.API_ENDPOINT', client: 'axios' },
  startConnection: { method: 'WS/SIGNALR', baseUrlVar: 'ENV.ATTENDANCE_API_ENDPOINT', client: 'SignalR' },
};

const contracts = [];
const wrapperPat = /\.(commonGet|commonPost|commonPut|commonDelete|commonCourseRegistrationGet|commonCourseRegistrationPost|commonCourseRegistrationPut|commonCourseRegistrationDelete|post|get)\b/;
const propAssignPat = /^\s*r\d+\['([A-Za-z0-9_]+)'\]\s*=\s*r\d+;/;
const respReadPat = /^\s*r\d+\s*=\s*r\d+\.([A-Za-z0-9_]+);/;

for (const mid of apiModules) {
  const info = modules.get(mid);
  if (!info) {
    continue;
  }
  const modLines = jsLines.slice(info.start - 1, info.end);

  let blockStart = 0;
  for (let idx = 0; idx < modLines.length; idx += 1) {
    const line = modLines[idx];
    const oname = /\/\/ Original name: ([A-Za-z0-9_]+)/.exec(line);
    if (!oname || oname[1] === '?anon_0_') {
      continue;
    }
    const fnName = oname[1];
    let rawSlice = modLines.slice(blockStart, idx + 1);
    blockStart = idx + 1;

    // Narrow to inner ?anon_0_ / function body if present to exclude module exports boilerplate
    const genIdx = rawSlice.findIndex((l) => l.includes('StartGenerator()'));
    const blockLines = genIdx >= 0 ? rawSlice.slice(genIdx) : rawSlice;
    const blockText = blockLines.join('\n');

    const eps = [];
    for (const m of blockText.matchAll(/'([^'\n]*(?:api\/|\/hubs\/)[^'\n]*)'/gi)) {
      eps.push(m[1]);
    }
    if (fnName === 'updateDeviceToken') {
      eps.push('/api/Authenticate/FuncUpsertDeviceApi');
    } else if (fnName === 'deleteDeviceToken') {
      eps.push('/api/Authenticate/FuncDeleteDeviceApi');
    }
    if (eps.length === 0) {
      continue;
    }

    let wrapperName = null;
    for (const bl of blockLines) {
      const wm = wrapperPat.exec(bl);
      if (wm) {
        wrapperName = wm[1];
      }
    }
    if (!wrapperName && blockText.includes('multipart/form-data')) {
      wrapperName = 'post';
    }
    if (!wrapperName && blockText.includes('addAndroidDownloads')) {
      wrapperName = 'get';
    }
    if (!wrapperName && blockText.includes('/hubs/attendance')) {
      wrapperName = 'startConnection';
    }
    const wrapperMeta = WRAPPER_TO_HTTP[wrapperName] || {
      method: blockText.includes('POST') ? 'POST' : 'GET',
      baseUrlVar: 'ENV.API_ENDPOINT',
      client: 'mainApiClient',
    };

    let contentType = 'application/json';
    let serialization = 'JSON';
    if (blockText.includes('multipart/form-data') || blockText.includes('FormData')) {
      contentType = 'multipart/form-data';
      serialization = 'FormData';
    } else if (blockText.includes('x-www-form-urlencoded') || blockText.includes('URLSearchParams')) {
      contentType = 'application/x-www-form-urlencoded';
      serialization = 'URLSearchParams';
    }

    const queryParams = new Set();
    for (const ep of eps) {
      const qIdx = ep.indexOf('?');
      if (qIdx >= 0) {
        const qPart = ep.slice(qIdx + 1);
        for (const pair of qPart.split('&')) {
          const k = pair.split('=')[0].trim();
          if (k) {
            queryParams.add(k);
          }
        }
      }
    }
    for (const m of blockText.matchAll(/'&([A-Za-z0-9_]+)='/g)) {
      queryParams.add(m[1]);
    }

    const saveIdx = blockLines.findIndex((l) => l.includes('SaveGenerator('));
    const preCallLines = saveIdx >= 0 ? blockLines.slice(0, saveIdx) : blockLines;
    const postCallLines = saveIdx >= 0 ? blockLines.slice(saveIdx) : [];

    const bodyKeys = new Set();
    const headers = new Set();
    for (const l of preCallLines) {
      const pm = propAssignPat.exec(l);
      if (pm) {
        const key = pm[1];
        if (key === 'headers' || key === 'Content-Type' || key === 'Authorization') {
          headers.add(key);
        } else if (key !== 'params' && key !== 'baseURL' && key !== 'responseType') {
          bodyKeys.add(key);
        }
      }
      if (l.includes('COURSE_REGISTATION_HEADER_REQUEST')) {
        headers.add('COURSE_REGISTATION_HEADER_REQUEST');
      }
      for (const fm of l.matchAll(/\.append\([^,]+,\s*'([^']+)'/g)) {
        bodyKeys.add(fm[1]);
      }
    }

    const responseFields = new Set();
    for (const l of postCallLines) {
      const rm = respReadPat.exec(l);
      if (rm) {
        const rf = rm[1];
        if (!['bind', 'apply', 'call', 'length'].includes(rf)) {
          responseFields.add(rf);
        }
      }
    }

    const callers = [];
    for (const [otherMid, otherTxt] of moduleTextCache.entries()) {
      if (otherMid === mid) {
        continue;
      }
      if (otherTxt.includes(fnName)) {
        const screenMatches = [...otherTxt.matchAll(/\/\/ Original name: ([A-Za-z0-9_]+Screen)/g)].map((m) => m[1]);
        callers.push({
          module_id: otherMid,
          screens: [...new Set(screenMatches)],
        });
      }
    }

    contracts.push({
      module_id: mid,
      function_name: fnName,
      line: info.start + idx,
      base_url_var: mid === 2050 ? 'ENV.ADMISSION_API_ENDPOINT' : wrapperMeta.baseUrlVar,
      client: wrapperMeta.client,
      http_method: wrapperMeta.method,
      wrapper: wrapperName || 'unknown',
      endpoints: [...new Set(eps)],
      content_type: contentType,
      serialization,
      query_params: [...queryParams],
      body_keys: [...bodyKeys],
      headers: [...headers],
      response_fields: [...responseFields],
      callers,
    });
  }
}

const endpointsSrc = fs.readFileSync(ENDPOINTS_TS, 'utf8');
const endpointLiteralsInTs = [...endpointsSrc.matchAll(/'([^']*(?:api\/|\/hubs\/)[^']*)'/gi)].map((m) => m[1]);

const output = {
  generated_at: new Date().toISOString(),
  source_bundle_js: 'Hermes_Source/output.js',
  total_contracts_traced: contracts.length,
  endpoints_ts_count: endpointLiteralsInTs.length,
  unknown_methods: contracts.filter((c) => !c.http_method || c.http_method === 'UNKNOWN').length,
  contracts,
};

fs.writeFileSync(OUT_JSON, JSON.stringify(output, null, 2), 'utf8');
console.log(`Traced ${contracts.length} clean API contracts. Unknown methods: ${output.unknown_methods}`);
const sample = contracts.filter((c) => c.body_keys.length > 0 || c.query_params.length > 0);
console.log(`Contracts with explicit body/query keys: ${sample.length}`);
for (const c of sample.slice(0, 45)) {
  console.log(`  [${c.module_id}] ${c.function_name} (${c.http_method} ${c.endpoints[0]}) | query=${JSON.stringify(c.query_params)} | body=${JSON.stringify(c.body_keys)}`);
}
