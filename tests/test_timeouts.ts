/**
 * 测试：Bash 超时配置
 *
 * 对应 Claude Code 的 timeouts.ts
 * 通过环境变量配置 Bash 默认/最大超时
 *
 * 运行方式：npx tsx tests/test_timeouts.ts
 */
import {
  getDefaultBashTimeoutMs,
  getMaxBashTimeoutMs,
} from '../src/infra/timeouts.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: getDefaultBashTimeoutMs 默认值
// ============================================================
{
  test('默认 2 分钟', getDefaultBashTimeoutMs({}) === 120_000);
}

// ============================================================
// Test 2: getDefaultBashTimeoutMs 环境变量
// ============================================================
{
  test('环境变量覆盖', getDefaultBashTimeoutMs({ BASH_DEFAULT_TIMEOUT_MS: '60000' }) === 60_000);
}

// ============================================================
// Test 3: getDefaultBashTimeoutMs 无效值
// ============================================================
{
  test('非数字使用默认', getDefaultBashTimeoutMs({ BASH_DEFAULT_TIMEOUT_MS: 'abc' }) === 120_000);
  test('0 使用默认', getDefaultBashTimeoutMs({ BASH_DEFAULT_TIMEOUT_MS: '0' }) === 120_000);
  test('负数使用默认', getDefaultBashTimeoutMs({ BASH_DEFAULT_TIMEOUT_MS: '-100' }) === 120_000);
}

// ============================================================
// Test 4: getMaxBashTimeoutMs 默认值
// ============================================================
{
  test('默认 10 分钟', getMaxBashTimeoutMs({}) === 600_000);
}

// ============================================================
// Test 5: getMaxBashTimeoutMs 环境变量
// ============================================================
{
  test('max 环境变量覆盖', getMaxBashTimeoutMs({ BASH_MAX_TIMEOUT_MS: '300000' }) === 300_000);
}

// ============================================================
// Test 6: getMaxBashTimeoutMs 不低于 default
// ============================================================
{
  // 当 max 设置低于 default 时，max 应至少等于 default
  test('max 不低于 default', getMaxBashTimeoutMs({ BASH_MAX_TIMEOUT_MS: '1000' }) >= getDefaultBashTimeoutMs({}));
}

// ============================================================
// Test 7: getMaxBashTimeoutMs 受 default 影响
// ============================================================
{
  const env = {
    BASH_DEFAULT_TIMEOUT_MS: '300000',
    BASH_MAX_TIMEOUT_MS: '200000',
  };
  test('max >= default（default 更大）', getMaxBashTimeoutMs(env) >= getDefaultBashTimeoutMs(env));
}

// ============================================================
// Test 8: getMaxBashTimeoutMs 无效值
// ============================================================
{
  test('max 非数字使用默认', getMaxBashTimeoutMs({ BASH_MAX_TIMEOUT_MS: 'abc' }) === 600_000);
}

// ============================================================
// Test 9: 正常范围
// ============================================================
{
  const env = {
    BASH_DEFAULT_TIMEOUT_MS: '30000',
    BASH_MAX_TIMEOUT_MS: '900000',
  };
  test('正常 default', getDefaultBashTimeoutMs(env) === 30_000);
  test('正常 max', getMaxBashTimeoutMs(env) === 900_000);
  test('max > default', getMaxBashTimeoutMs(env) > getDefaultBashTimeoutMs(env));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nTimeouts tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
