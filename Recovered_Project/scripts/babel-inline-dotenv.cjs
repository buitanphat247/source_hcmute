const fs = require('node:fs');
const path = require('node:path');

function loadDotEnv(envPath) {
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

const ALLOWED_KEYS = new Set([
  'API_ENDPOINT',
  'API_KEY',
  'CLIENT_ID',
  'ATTENDANCE_API_ENDPOINT',
  'EXTRA_API_ENDPOINT',
  'COURSE_REGISTRATION_API_ENDPOINT',
  'COURSE_REGISTRATION_API_KEY',
  'COURSE_REGISTRATION_CLIENT_ID',
  'ADMISSION_API_ENDPOINT',
  'ADMISSION_BASE_URL',
  'ADMISSION_PAGE_URL',
  'EBILL_URL',
  'EBILL_CUSTOMER_ID',
  'USE_MOCK_API',
]);

module.exports = function inlineDotEnvPlugin({ types: t }) {
  // Keep Jest dynamically reading process.env so unit tests can mock/override env vars
  if (process.env.JEST_WORKER_ID) {
    return { visitor: {} };
  }
  const envFile = loadDotEnv(path.resolve(__dirname, '..', '.env'));
  const resolved = { ...envFile };
  for (const k of ALLOWED_KEYS) {
    if (process.env[k] !== undefined) {
      resolved[k] = process.env[k];
    }
  }

  return {
    visitor: {
      OptionalMemberExpression(p) {
        if (
          p.get('object').matchesPattern('process.env') &&
          t.isIdentifier(p.node.property) &&
          ALLOWED_KEYS.has(p.node.property.name) &&
          resolved[p.node.property.name] !== undefined
        ) {
          p.replaceWith(t.stringLiteral(String(resolved[p.node.property.name])));
        }
      },
      MemberExpression(p) {
        if (
          p.get('object').matchesPattern('process.env') &&
          t.isIdentifier(p.node.property) &&
          ALLOWED_KEYS.has(p.node.property.name) &&
          resolved[p.node.property.name] !== undefined
        ) {
          p.replaceWith(t.stringLiteral(String(resolved[p.node.property.name])));
        }
      },
    },
  };
};

