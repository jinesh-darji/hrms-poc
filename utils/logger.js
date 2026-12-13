const config = require('./config');

const LEVELS = Object.freeze({ error: 0, warn: 1, info: 2, debug: 3 });
const activeLevel = LEVELS[config.logLevel] ?? LEVELS.info;

function write(level, scope, message, context) {
  if (LEVELS[level] > activeLevel) {
    return;
  }
  const entry = {
    time: new Date().toISOString(),
    level: level.toUpperCase(),
    scope,
    message,
    ...(context && { context }),
  };
  const output = level === 'error' || level === 'warn' ? console.error : console.log;
  output(JSON.stringify(entry));
}

/**
 * Creates a logger bound to a scope (usually a page object or test name).
 * Each entry is one JSON line, so logs stay readable in the console and
 * in the stdout attachment Allure adds to every test.
 */
function createLogger(scope) {
  return Object.freeze({
    error: (message, context) => write('error', scope, message, context),
    warn: (message, context) => write('warn', scope, message, context),
    info: (message, context) => write('info', scope, message, context),
    debug: (message, context) => write('debug', scope, message, context),
  });
}

module.exports = { createLogger };
