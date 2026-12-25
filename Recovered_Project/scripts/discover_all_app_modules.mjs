import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUTPUT_JS = path.join(ROOT, 'Hermes_Source', 'output.js');
const jsLines = fs.readFileSync(OUTPUT_JS, 'utf8').split(/\r?\n/);

const modules = [];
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
      if (m) {
        modId = Number(m[1]);
      }
      const ma = arrPat.exec(jsLines[k]);
      if (ma) {
        deps = ma[1].split(',').map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n));
      }
      if (startPat.test(jsLines[k])) {
        break;
      }
    }
    if (modId !== null) {
      const text = jsLines.slice(start - 1, end).join('\n');
      const origNames = [...new Set([...text.matchAll(/\/\/ Original name: ([A-Za-z0-9_]+)/g)].map((m) => m[1]))];
      const screenNames = origNames.filter((n) =>
        /(Screen|Navigator|Stack|Modal|Sheet|BottomSheet|Drawer)$/.test(n)
      );
      modules.push({ id: modId, start, end, lines: end - start + 1, deps, origNames, screenNames });
    }
    i = j;
  }
}

// Inspect specific target modules requested + all app modules >= 2070
const appScreens = modules.filter(
  (m) => m.id >= 2070 && (m.screenNames.length > 0 || m.origNames.length > 0)
);

console.log(`Total modules: ${modules.length}`);
console.log(`App-range (>=2070) modules with Screen/Navigator/Modal names:`);
for (const m of appScreens) {
  if (m.screenNames.length > 0) {
    console.log(`  M${m.id} (L${m.start}-${m.end}, ${m.lines}L): screens=${JSON.stringify(m.screenNames)} | orig=${JSON.stringify(m.origNames.slice(0, 8))}`);
  }
}

const outPath = path.join(ROOT, 'DISCOVERED_APP_MODULES.json');
fs.writeFileSync(outPath, JSON.stringify({ total_modules: modules.length, app_screen_modules: appScreens }, null, 2), 'utf8');
console.log(`Wrote ${outPath}`);

