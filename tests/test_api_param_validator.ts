/**
 * 测试：ApiParamValidator - API 参数验证
 *
 * Cycle 22：验证 temperature, top_p, max_tokens, thinking 等 API 参数
 */

import {
  validateTemperature,
  validateTopP,
  validateMaxTokens,
  validateThinkingBudget,
  validateApiParams,
  type ApiParams,
  type ValidationResult,
} from '../src/services/api_param_validator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertOk(result: ValidationResult, msg: string): void {
  if (result.ok) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — ${result.error}`); }
}

function assertErr(result: ValidationResult, msg: string, pattern?: string): void {
  if (!result.ok) {
    passed++;
    if (pattern && !result.error.includes(pattern)) {
      failed++; passed--;
      console.error(`  FAIL: ${msg} — error "${result.error}" 不含 "${pattern}"`);
    }
  } else {
    failed++;
    console.error(`  FAIL: ${msg} — 期望错误但通过了`);
  }
}

// ── temperature 验证 ──

console.log('temperature 验证');

assertOk(validateTemperature(0), 'temperature=0 合法');
assertOk(validateTemperature(1), 'temperature=1 合法');
assertOk(validateTemperature(0.5), 'temperature=0.5 合法');
assertOk(validateTemperature(undefined), 'temperature=undefined 合法');
assertErr(validateTemperature(-0.1), 'temperature=-0.1 非法', '0');
assertErr(validateTemperature(1.1), 'temperature=1.1 非法', '1');
assertErr(validateTemperature(NaN), 'temperature=NaN 非法');
assertErr(validateTemperature(Infinity), 'temperature=Infinity 非法');

// ── top_p 验证 ──

console.log('top_p 验证');

assertOk(validateTopP(0), 'topP=0 合法');
assertOk(validateTopP(1), 'topP=1 合法');
assertOk(validateTopP(0.9), 'topP=0.9 合法');
assertOk(validateTopP(undefined), 'topP=undefined 合法');
assertErr(validateTopP(-0.01), 'topP=-0.01 非法');
assertErr(validateTopP(1.5), 'topP=1.5 非法');
assertErr(validateTopP(NaN), 'topP=NaN 非法');

// ── max_tokens 验证 ──

console.log('max_tokens 验证');

assertOk(validateMaxTokens(1), 'maxTokens=1 合法');
assertOk(validateMaxTokens(128000), 'maxTokens=128000 合法');
assertOk(validateMaxTokens(undefined), 'maxTokens=undefined 合法');
assertErr(validateMaxTokens(0), 'maxTokens=0 非法', '正整数');
assertErr(validateMaxTokens(-1), 'maxTokens=-1 非法');
assertErr(validateMaxTokens(1.5), 'maxTokens=1.5 非法', '整数');
assertErr(validateMaxTokens(200000), 'maxTokens=200000 超上限', '128000');

// ── thinking budget 验证 ──

console.log('thinking budget 验证');

assertOk(validateThinkingBudget(1024), 'budget=1024 合法');
assertOk(validateThinkingBudget(100000), 'budget=100000 合法');
assertOk(validateThinkingBudget(undefined), 'budget=undefined 合法');
assertErr(validateThinkingBudget(0), 'budget=0 非法');
assertErr(validateThinkingBudget(-100), 'budget=-100 非法');
assertErr(validateThinkingBudget(1.5), 'budget=1.5 非法', '整数');
assertErr(validateThinkingBudget(200000), 'budget=200000 超上限');

// ── 组合验证 ──

console.log('组合验证');

{
  // 全部默认（undefined）：合法
  const r1 = validateApiParams({});
  assertOk(r1, '空参数合法');
}

{
  // 正常参数组合
  const r2 = validateApiParams({ temperature: 0.7, topP: 0.9, maxTokens: 4096 });
  assertOk(r2, '正常参数组合合法');
}

{
  // temperature 非法
  const r3 = validateApiParams({ temperature: 2.0 });
  assertErr(r3, 'temperature 超范围触发组合验证失败');
}

{
  // thinking + temperature > 0 冲突警告
  const r4 = validateApiParams({ temperature: 0.5, thinkingBudget: 8000 });
  assertErr(r4, 'thinking + temperature>0 冲突', 'thinking');
}

{
  // thinking + temperature = 0 可以
  const r5 = validateApiParams({ temperature: 0, thinkingBudget: 8000 });
  assertOk(r5, 'thinking + temperature=0 允许');
}

{
  // thinking + temperature undefined 可以
  const r6 = validateApiParams({ thinkingBudget: 8000 });
  assertOk(r6, 'thinking + 无 temperature 允许');
}

// ── 类型异常输入 ──

console.log('异常输入');

assertErr(validateTemperature('hello' as any), '字符串输入');
assertErr(validateMaxTokens([] as any), '数组输入');

// ── parseNumber 辅助（从字符串解析） ──

console.log('parseNumber 解析');

import { parseNumberParam } from '../src/services/api_param_validator.js';

{
  const r1 = parseNumberParam('0.7');
  assert(r1.ok && r1.value === 0.7, '解析 "0.7" → 0.7');
}
{
  const r2 = parseNumberParam('abc');
  assert(!r2.ok, '解析 "abc" 失败');
}
{
  const r3 = parseNumberParam('');
  assert(!r3.ok, '解析 "" 失败');
}
{
  const r4 = parseNumberParam('42');
  assert(r4.ok && r4.value === 42, '解析 "42" → 42');
}
{
  const r5 = parseNumberParam(undefined);
  assert(r5.ok && r5.value === undefined, '解析 undefined → undefined');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
