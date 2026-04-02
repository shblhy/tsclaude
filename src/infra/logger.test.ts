/**
 * Logger 测试
 *
 * 运行: npx tsx src/infra/logger.test.ts
 */

import { Logger, LogLevel } from './logger.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicLogging() {
  const logs: string[] = [];
  const logger = new Logger({
    level: LogLevel.Debug,
    output: (msg) => logs.push(msg),
  });

  logger.debug('debug message');
  logger.info('info message');
  logger.warn('warn message');
  logger.error('error message');

  assert(logs.length === 4, 'should log all levels');
  assert(logs[0].includes('debug message'), 'should log debug');
  assert(logs[3].includes('error message'), 'should log error');

  console.log('✓ testBasicLogging');
}

function testLogLevel() {
  const logs: string[] = [];
  const logger = new Logger({
    level: LogLevel.Warn,
    output: (msg) => logs.push(msg),
  });

  logger.debug('debug');
  logger.info('info');
  logger.warn('warn');
  logger.error('error');

  assert(logs.length === 2, 'should only log warn and error');
  assert(logs[0].includes('warn'), 'should log warn');
  assert(logs[1].includes('error'), 'should log error');

  console.log('✓ testLogLevel');
}

function testChild() {
  const logs: string[] = [];
  const logger = new Logger({
    level: LogLevel.Info,
    output: (msg) => logs.push(msg),
  });

  const child = logger.child({ module: 'test' });
  child.info('message');

  assert(logs.length === 1, 'should log from child');
  assert(logs[0].includes('module'), 'should include context');
  assert(logs[0].includes('test'), 'should include context value');

  console.log('✓ testChild');
}

function testFormatting() {
  const logs: string[] = [];
  const logger = new Logger({
    level: LogLevel.Info,
    output: (msg) => logs.push(msg),
  });

  logger.info('user %s logged in', 'alice');

  assert(logs[0].includes('alice'), 'should format message');

  console.log('✓ testFormatting');
}

function testSilent() {
  const logs: string[] = [];
  const logger = new Logger({
    level: LogLevel.Silent,
    output: (msg) => logs.push(msg),
  });

  logger.error('error');

  assert(logs.length === 0, 'should not log in silent mode');

  console.log('✓ testSilent');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicLogging();
    testLogLevel();
    testChild();
    testFormatting();
    testSilent();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
