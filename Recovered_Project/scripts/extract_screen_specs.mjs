import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\Admin\\Desktop\\APK_Source';
const SCRATCH_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\3ea4b0e7-6e6b-403a-984d-734f8fcbc2cc\\scratch';
const jsLines = fs.readFileSync(path.join(ROOT, 'Hermes_Source', 'output.js'), 'utf8').split(/\r?\n/);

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
    if (modId !== null) modules.set(modId, { id: modId, start, end, lines: end - start + 1 });
    i = j;
  }
}

// Find all app modules >= 2070 and M1660, M1665, M1669 + check M2070..2607 for screens/modals/navs
const inspectIds = [
  1660, 1665, 1669, 2077, 2086, 2087, 2114, 2117, 2142, 2146, 2148, 2149,
  2162, 2171, 2175, 2181, 2183, 2184, 2186, 2212, 2230, 2238, 2245, 2247, 2249,
  2266, 2274, 2284, 2306, 2309, 2311, 2318, 2320, 2321, 2324, 2326, 2327, 2328,
  2331, 2377, 2378, 2380, 2387, 2393, 2396, 2398, 2401, 2449, 2486,
];
for (let x = 2334; x <= 2375; x += 1) inspectIds.push(x);

const specs = {};
for (const id of [...new Set(inspectIds)].sort((a, b) => a - b)) {
  const m = modules.get(id);
  if (!m) continue;
  const text = jsLines.slice(m.start - 1, m.end).join('\n');
  const exportsList = [...new Set([...text.matchAll(/r\d+\['([A-Za-z0-9_]+)'\]\s*=\s*r\d+/g)].map((x) => x[1]))]
    .filter((k) => k !== '__esModule' && k !== 'value');
  const origNames = [...new Set([...text.matchAll(/\/\/ Original name: ([A-Za-z0-9_$]+)/g)].map((x) => x[1]))]
    .filter((n) => n !== '?anon_0_' && n !== '_interopRequireWildcard');
  const routeMatch = [...new Set([...text.matchAll(/useTypeRoute[^'\n]*['"]([A-Za-z0-9_]+)['"]|navigate[^'\n]*['"]([A-Za-z0-9_]+)['"]/g)].flatMap((x) => [x[1], x[2]].filter(Boolean)))];
  const serviceCalls = [...new Set([...text.matchAll(/\.(fetch[A-Za-z0-9_]+|submit[A-Za-z0-9_]+|regist[A-Za-z0-9_]+|remove[A-Za-z0-9_]+|delete[A-Za-z0-9_]+|update[A-Za-z0-9_]+|validate[A-Za-z0-9_]+|register[A-Za-z0-9_]+|unregister[A-Za-z0-9_]+|attendance[A-Za-z0-9_]+|login[A-Za-z0-9_]+|logout[A-Za-z0-9_]+|changePassword|forgotPassword|printDocument|generateAttendanceQRCode|getAttendanceCampus)/g)].map((x) => x[1]))];
  const strings = [...new Set([...text.matchAll(/'([^'\n\\]{1,100})'/g)].map((x) => x[1]))];
  const fieldProps = [...new Set([...text.matchAll(/\.([A-Za-z][A-Za-z0-9_]{1,40})/g)].map((x) => x[1]))]
    .filter((p) => !['bind', 'default', 'useState', 'useEffect', 'useCallback', 'useMemo', 'useRef', 'current', 'length', 'map', 'filter', 'forEach', 'find', 'some', 'includes', 'push', 'join', 'slice', 'split', 'trim', 'toString', 'jsx', 'jsxs', 'Fragment', 'style', 'styles', 'props', 'children', 'then', 'catch', 'concat', 'apply', 'defineProperty', 'Object', 'Array', 'HermesInternal', '__esModule', 'assign', 'keys', 'values'].includes(p));

  specs[`M${id}`] = {
    id,
    start: m.start,
    end: m.end,
    lines: m.lines,
    exportsList: exportsList.slice(0, 15),
    origNames: origNames.slice(0, 25),
    routeMatch,
    serviceCalls,
    fieldProps: fieldProps.slice(0, 120),
    i18nAndUiStrings: strings.filter((s) => s.includes('.') || s.length >= 3).slice(0, 80),
  };
}

// Also scan ALL M2070..M2606 for any Screen/BottomSheet/Modal/Navigator/Form exports we didn't list yet
const allScreensFound = [];
for (const [id, m] of modules.entries()) {
  if (id < 2070) continue;
  const text = jsLines.slice(m.start - 1, m.end).join('\n');
  const origNames = [...new Set([...text.matchAll(/\/\/ Original name: ([A-Za-z0-9_$]+)/g)].map((x) => x[1]))];
  const screenLike = origNames.filter((n) => /(Screen|BottomSheet|Modal|Tab|Stack|Drawer|Navigator|Dialog)$/.test(n));
  if (screenLike.length > 0) {
    allScreensFound.push({ id: `M${id}`, lines: m.lines, names: screenLike });
  }
}

fs.writeFileSync(
  path.join(SCRATCH_DIR, 'screen_specs.json'),
  JSON.stringify({ allScreensCount: allScreensFound.length, allScreensFound, specs }, null, 2),
  'utf8'
);
console.log(`Total screen/modal/tab modules M2070+: ${allScreensFound.length}`);
for (const s of allScreensFound) {
  console.log(`  ${s.id} (${s.lines}L): ${s.names.join(', ')}`);
}

