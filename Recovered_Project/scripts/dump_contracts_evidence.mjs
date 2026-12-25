import fs from 'node:fs';
import path from 'node:path';

const SCRATCH_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\3ea4b0e7-6e6b-403a-984d-734f8fcbc2cc\\scratch';
const ROOT = 'c:\\Users\\Admin\\Desktop\\APK_Source';
const jsLines = fs.readFileSync(path.join(ROOT, 'Hermes_Source', 'output.js'), 'utf8').split(/\r?\n/);
const d = JSON.parse(fs.readFileSync(path.join(SCRATCH_DIR, 'decoded_wrappers_and_callers.json'), 'utf8'));

let out = '=== CALLER FINDINGS FOR PASS-THROUGH & p1..p4 ===\n';
for (const [fn, arr] of Object.entries(d.callerFindings)) {
  if (arr.length === 0) continue;
  out += `\n[${fn}]\n`;
  for (const c of arr) {
    out += `  ${c.module} L${c.line}: keysWritten=${JSON.stringify(c.keysWritten)} | strings=${JSON.stringify(c.strings.slice(0, 15))}\n`;
  }
}

// Inspect exact generator bodies in M2042/M2044/M2048 for p1..p4 and ReqParam
out += '\n=== P1..P4 AND REQPARAM DEFINITIONS IN M2042/M2044/M2048 ===\n';
const ranges = [
  ['M2042', 754495, 754615],
  ['M2044_markDetail', 756140, 756235],
  ['M2044_confirm_tuition_course', 756800, 759970],
  ['M2048_p1p4', 760650, 761920],
];

for (const [label, s, e] of ranges) {
  const block = jsLines.slice(s - 1, e);
  out += `\n--- ${label} (${s}-${e}) ---\n`;
  for (let i = 0; i < block.length; i += 1) {
    const line = block[i];
    if (
      /Original name:|function\*?\(|p[1-4]|ReqParam|api\/|Authen/.test(line)
    ) {
      out += `${s + i}: ${line.trim()}\n`;
    }
  }
}

fs.writeFileSync(path.join(SCRATCH_DIR, 'exact_contracts_evidence.txt'), out, 'utf8');
console.log('Lines in exact_contracts_evidence.txt:', out.split('\n').length);

