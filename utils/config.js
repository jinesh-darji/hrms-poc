import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// ES modules have no __dirname; resolve paths from the project root instead.
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

dotenv.config({ path: path.join(projectRoot, '.env'), quiet: true });

const DEFAULTS = {
  BASE_URL: 'https://opensource-demo.orangehrmlive.com',
  ADMIN_USERNAME: 'Admin',
  ADMIN_PASSWORD: 'admin123',
  LOG_LEVEL: 'info',
};

function readSetting(name) {
  // An unset or blank variable falls back to the default.
  const value = (process.env[name]?.trim() || DEFAULTS[name] || '').trim();
  if (!value) {
    throw new Error(`Missing required setting "${name}". Add it to .env (see .env.example).`);
  }
  return value;
}

const config = Object.freeze({
  baseUrl: readSetting('BASE_URL').replace(/\/+$/, ''),
  admin: Object.freeze({
    username: readSetting('ADMIN_USERNAME'),
    password: readSetting('ADMIN_PASSWORD'),
  }),
  logLevel: readSetting('LOG_LEVEL').toLowerCase(),
  adminAuthFile: path.join(projectRoot, '.auth', 'admin.json'),
  isCI: Boolean(process.env.CI),
});

export default config;
