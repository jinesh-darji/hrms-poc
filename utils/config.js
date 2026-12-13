const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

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
  adminAuthFile: path.resolve(__dirname, '..', '.auth', 'admin.json'),
  isCI: Boolean(process.env.CI),
});

module.exports = config;
