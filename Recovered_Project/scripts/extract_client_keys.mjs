import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUTPUT_JS = path.join(ROOT, 'Hermes_Source', 'output.js');
const BUILD_CONFIG = path.join(ROOT, 'sources', 'psctelecom', 'uis', 'universal', 'BuildConfig.java');
const STRINGS_XML = path.join(ROOT, 'resources', 'res', 'values', 'strings.xml');
const NET_SEC_XML = path.join(ROOT, 'resources', 'res', 'xml', 'network_security_config.xml');
const PRIVATE_KEY_JAVA = path.join(ROOT, 'sources', 'com', 'reactnativekeysjsi', 'PrivateKey.java');

const jsText = fs.readFileSync(OUTPUT_JS, 'utf8');
const jsLines = jsText.split(/\r?\n/);

// 1. Extract all getConfigValue(...) calls in output.js
const configKeys = [];
for (let i = 0; i < jsLines.length; i += 1) {
  if (jsLines[i].includes('getConfigValue')) {
    const snippet = jsLines.slice(i, Math.min(i + 6, jsLines.length)).join('\n');
    const m = /'([A-Z0-9_]+)'/.exec(snippet);
    if (m) {
      configKeys.push({ key: m[1], line: i + 1 });
    }
  }
}

// 2. Extract public BuildConfig.java fields
const bcText = fs.readFileSync(BUILD_CONFIG, 'utf8');
const buildConfig = {};
for (const m of bcText.matchAll(/public static final (\w+) ([A-Z0-9_]+) = ([^;]+);/g)) {
  buildConfig[m[2]] = m[3].replace(/^"|"$/g, '');
}

// 3. Extract OAuth/SSO strings from Module 2087 / 1647 / 1648 / 1651 (lines ~619000..623000 & ~777800..780000)
const oauthMatches = new Set();
for (const m of jsText.matchAll(/'(https?:\/\/[^'\n]+|msauth[^'\n]+|psctelecom[^'\n]+)'/g)) {
  const val = m[1];
  if (
    val.includes('microsoft') ||
    val.includes('google') ||
    val.includes('adfs') ||
    val.includes('sso') ||
    val.includes('hcmute') ||
    val.includes('e-bills') ||
    val.includes('psctelecom') ||
    val.includes('openid') ||
    val.includes('oauth')
  ) {
    oauthMatches.add(val);
  }
}

// 4. Parse network_security_config.xml domains
const netSecText = fs.readFileSync(NET_SEC_XML, 'utf8');
const domains = [...netSecText.matchAll(/<domain[^>]*>([^<\s]+)/g)].map((m) => m[1].trim());

// 5. Parse Firebase public app metadata from strings.xml (no private secrets)
const stringsText = fs.readFileSync(STRINGS_XML, 'utf8');
const firebaseStrings = {};
for (const name of ['google_app_id', 'google_storage_bucket', 'com.google.firebase.crashlytics.mapping_file_id']) {
  const m = new RegExp(`<string name="${name}">([^<]+)</string>`).exec(stringsText);
  if (m) {
    firebaseStrings[name] = m[1];
  }
}

const libSoExists = fs.existsSync(path.join(ROOT, 'resources', 'lib'));
const privateKeyPresent = fs.existsSync(PRIVATE_KEY_JAVA);

const result = {
  extracted_at: new Date().toISOString(),
  native_so_status: {
    resources_lib_exists: libSoExists,
    private_key_java_present: privateKeyPresent,
    blocker: libSoExists
      ? null
      : 'resources/lib/libreact-native-keys.so and original .apk are absent in workspace; native JNI decryption (KeysModule.getJniJsonStringifyData) cannot run without the .so binary.',
  },
  build_config_public: buildConfig,
  network_security_domains: [...new Set(domains)],
  firebase_metadata: firebaseStrings,
  oauth_and_portal_urls: [...oauthMatches].sort(),
  js_config_keys_accessed: [...new Map(configKeys.map((c) => [c.key, c])).values()],
};

const outPath = path.join(ROOT, 'CLIENT_CONFIG_EXTRACTED.json');
fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf8');
console.log(`Wrote ${outPath}`);
console.log('Native .so exists:', libSoExists);
console.log('Domains:', result.network_security_domains);
console.log('Config keys accessed:', result.js_config_keys_accessed.map((x) => x.key));
console.log('OAuth/Portal URLs:', result.oauth_and_portal_urls);

