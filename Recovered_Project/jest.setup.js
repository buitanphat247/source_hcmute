/* eslint-env jest */
const fs = require('node:fs');
const path = require('node:path');

const localEnvPath = path.resolve(__dirname, '.env');
const exampleEnvPath = path.resolve(__dirname, '.env.example');
const envPath = fs.existsSync(localEnvPath) ? localEnvPath : exampleEnvPath;
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const k = line.slice(0, eq).trim();
    const v = line.slice(eq + 1).trim();
    if (process.env[k] === undefined) {
      process.env[k] = v;
    }
  }
}

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      setItem: jest.fn(async (k, v) => {
        store.set(k, v);
      }),
      getItem: jest.fn(async (k) => (store.has(k) ? store.get(k) : null)),
      removeItem: jest.fn(async (k) => {
        store.delete(k);
      }),
      multiRemove: jest.fn(async (keys) => {
        for (const k of keys) store.delete(k);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
    },
  };
});

jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    WebView: (props) => React.createElement(View, props),
    default: (props) => React.createElement(View, props),
  };
});
