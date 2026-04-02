/**
 * Process 测试
 *
 * 运行: npx tsx src/tools/process.test.ts
 */

import { Process } from './process.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testExec() {
  const proc = new Process();

  const result = await proc.exec('echo "hello"');

  assert(result.stdout.includes('hello'), 'should capture stdout');
  assert(result.exitCode === 0, 'should have exit code 0');

  console.log('✓ testExec');
}

async function testExecError() {
  const proc = new Process();

  let threw = false;
  try {
    await proc.exec('exit 1');
  } catch (e: any) {
    threw = true;
    assert(e.exitCode === 1, 'should have exit code 1');
  }

  assert(threw === true, 'should throw on non-zero exit');

  console.log('✓ testExecError');
}

async function testExecWithInput() {
  const proc = new Process();

  const result = await proc.exec('cat', { input: 'test input' });

  assert(result.stdout.includes('test input'), 'should pass input to stdin');

  console.log('✓ testExecWithInput');
}

async function testExecWithCwd() {
  const proc = new Process();

  const result = await proc.exec('pwd', { cwd: '/tmp' });

  assert(result.stdout.includes('/tmp'), 'should execute in specified directory');

  console.log('✓ testExecWithCwd');
}

async function testExecWithEnv() {
  const proc = new Process();

  const result = await proc.exec('echo $TEST_VAR', {
    env: { TEST_VAR: 'test_value' },
  });

  assert(result.stdout.includes('test_value'), 'should use environment variables');

  console.log('✓ testExecWithEnv');
}

async function testExecWithTimeout() {
  const proc = new Process();

  let threw = false;
  try {
    await proc.exec('sleep 5', { timeout: 100 });
  } catch (e: any) {
    threw = true;
    assert(e.message.includes('timeout'), 'should timeout');
  }

  assert(threw === true, 'should throw on timeout');

  console.log('✓ testExecWithTimeout');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testExec();
    await testExecError();
    await testExecWithInput();
    await testExecWithCwd();
    await testExecWithEnv();
    await testExecWithTimeout();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
