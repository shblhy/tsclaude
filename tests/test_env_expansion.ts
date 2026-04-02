/**
 * 测试：env_expansion - 环境变量展开
 *
 * Cycle 61：${VAR}、${VAR:-default}、缺失变量、嵌套、边界情况
 */

import { expandEnvVarsInString } from '../src/infra/env_expansion.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本展开 ──

console.log('基本展开');

{
  // 设置测试用环境变量
  process.env['TEST_ENV_EXP_A'] = 'hello';
  process.env['TEST_ENV_EXP_B'] = 'world';

  const r1 = expandEnvVarsInString('${TEST_ENV_EXP_A}');
  assertEq(r1.expanded, 'hello', '单个变量展开');
  assertEq(r1.missingVars.length, 0, '无缺失变量');

  const r2 = expandEnvVarsInString('${TEST_ENV_EXP_A} ${TEST_ENV_EXP_B}');
  assertEq(r2.expanded, 'hello world', '多个变量展开');

  const r3 = expandEnvVarsInString('prefix-${TEST_ENV_EXP_A}-suffix');
  assertEq(r3.expanded, 'prefix-hello-suffix', '前后缀保留');
}

// ── 默认值 ──

console.log('默认值');

{
  // 确保这个变量不存在
  delete process.env['TEST_ENV_EXP_MISSING'];

  const r1 = expandEnvVarsInString('${TEST_ENV_EXP_MISSING:-fallback}');
  assertEq(r1.expanded, 'fallback', '缺失变量使用默认值');
  assertEq(r1.missingVars.length, 0, '有默认值则不报缺失');

  // 变量存在时，默认值不生效
  process.env['TEST_ENV_EXP_EXISTS'] = 'actual';
  const r2 = expandEnvVarsInString('${TEST_ENV_EXP_EXISTS:-fallback}');
  assertEq(r2.expanded, 'actual', '变量存在时使用实际值');

  // 空默认值
  const r3 = expandEnvVarsInString('${TEST_ENV_EXP_MISSING:-}');
  assertEq(r3.expanded, '', '空默认值');
}

// ── 缺失变量 ──

console.log('缺失变量');

{
  delete process.env['TEST_ENV_EXP_NONE'];
  delete process.env['TEST_ENV_EXP_NONE2'];

  const r1 = expandEnvVarsInString('${TEST_ENV_EXP_NONE}');
  assertEq(r1.missingVars.length, 1, '1 个缺失变量');
  assertEq(r1.missingVars[0], 'TEST_ENV_EXP_NONE', '缺失变量名');
  assertEq(r1.expanded, '${TEST_ENV_EXP_NONE}', '缺失变量保留原文');

  const r2 = expandEnvVarsInString('${TEST_ENV_EXP_NONE} ${TEST_ENV_EXP_NONE2}');
  assertEq(r2.missingVars.length, 2, '2 个缺失变量');
}

// ── 无变量引用 ──

console.log('无变量引用');

{
  const r1 = expandEnvVarsInString('plain text');
  assertEq(r1.expanded, 'plain text', '纯文本不变');
  assertEq(r1.missingVars.length, 0, '无缺失');

  const r2 = expandEnvVarsInString('');
  assertEq(r2.expanded, '', '空字符串');
  assertEq(r2.missingVars.length, 0, '空字符串无缺失');
}

// ── 边界情况 ──

console.log('边界情况');

{
  // $VAR（无花括号）不展开
  process.env['TEST_ENV_EXP_X'] = 'val';
  const r1 = expandEnvVarsInString('$TEST_ENV_EXP_X');
  assertEq(r1.expanded, '$TEST_ENV_EXP_X', '$VAR 无花括号不展开');

  // 混合：有存在的和缺失的
  process.env['TEST_ENV_EXP_OK'] = 'yes';
  delete process.env['TEST_ENV_EXP_NO'];
  const r2 = expandEnvVarsInString('${TEST_ENV_EXP_OK} ${TEST_ENV_EXP_NO}');
  assertEq(r2.expanded, 'yes ${TEST_ENV_EXP_NO}', '混合展开');
  assertEq(r2.missingVars.length, 1, '只报缺失的');

  // 默认值中含特殊字符
  const r3 = expandEnvVarsInString('${TEST_ENV_EXP_NO:-http://localhost:8080}');
  assertEq(r3.expanded, 'http://localhost:8080', '默认值含特殊字符');
}

// ── 空值变量 ──

console.log('空值变量');

{
  process.env['TEST_ENV_EXP_EMPTY'] = '';
  const r1 = expandEnvVarsInString('${TEST_ENV_EXP_EMPTY}');
  assertEq(r1.expanded, '', '空值变量展开为空');
  assertEq(r1.missingVars.length, 0, '空值不算缺失');

  // 空值变量有默认值时，仍用空值（因为变量存在）
  const r2 = expandEnvVarsInString('${TEST_ENV_EXP_EMPTY:-default}');
  assertEq(r2.expanded, '', '空值变量不使用默认值');
}

// ── 清理 ──

delete process.env['TEST_ENV_EXP_A'];
delete process.env['TEST_ENV_EXP_B'];
delete process.env['TEST_ENV_EXP_EXISTS'];
delete process.env['TEST_ENV_EXP_X'];
delete process.env['TEST_ENV_EXP_OK'];
delete process.env['TEST_ENV_EXP_EMPTY'];

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
