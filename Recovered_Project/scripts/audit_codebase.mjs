import fs from 'node:fs';
import path from 'node:path';

const PROJ = path.resolve(import.meta.dirname, '..');
const SRC = path.join(PROJ, 'src');

const tsFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      tsFiles.push(full);
    }
  }
}
walk(SRC);
tsFiles.push(path.join(PROJ, 'App.tsx'), path.join(PROJ, 'index.js'));

const issues = [];
const importPat = /from\s+['"](\.[^'"]+)['"]/g;
const assetPat = /require\(['"]([^'"]+)['"]\)/g;

for (const file of tsFiles) {
  const rel = path.relative(PROJ, file);
  const txt = fs.readFileSync(file, 'utf8');

  if (/\b(TODO|FIXME|Not implemented)\b/.test(txt)) {
    issues.push({ type: 'TODO_OR_FIXME', file: rel });
  }
  if (txt.includes('() => {}')) {
    issues.push({ type: 'EMPTY_HANDLER', file: rel });
  }
  if (txt.includes('Giao diện tái dựng từ')) {
    issues.push({ type: 'PLACEHOLDER_SCREEN', file: rel });
  }

  for (const m of txt.matchAll(importPat)) {
    const target = path.resolve(path.dirname(file), m[1]);
    const candidates = [
      target,
      `${target}.ts`,
      `${target}.tsx`,
      path.join(target, 'index.ts'),
      path.join(target, 'index.tsx'),
    ];
    if (!candidates.some((c) => fs.existsSync(c))) {
      issues.push({ type: 'BROKEN_IMPORT', file: rel, target: m[1] });
    }
  }

  for (const m of txt.matchAll(assetPat)) {
    if (m[1].startsWith('.')) {
      const assetPath = path.resolve(path.dirname(file), m[1]);
      if (!fs.existsSync(assetPath)) {
        issues.push({ type: 'MISSING_ASSET', file: rel, asset: m[1] });
      }
    }
  }
}

// Verify zero mock-by-default in environment.ts
const envTxt = fs.readFileSync(path.join(SRC, 'config', 'environment.ts'), 'utf8');
if (!envTxt.includes("envSource.USE_MOCK_API === 'true'")) {
  issues.push({ type: 'MOCK_BY_DEFAULT_RISK', file: 'src/config/environment.ts' });
}

console.log(`Audited ${tsFiles.length} files. Issues found: ${issues.length}`);
if (issues.length > 0) {
  console.error(JSON.stringify(issues, null, 2));
  process.exit(1);
}

