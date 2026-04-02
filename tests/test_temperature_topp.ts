/**
 * 测试：temperature/topP 参数支持
 *
 * Cycle 48：Config 字段、ConfigValidator 校验、ApiParamValidator 集成
 */

import { ConfigValidator } from '../src/services/config_validator.js';
import { validateApiParams } from '../src/services/api_param_validator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

const BASE_CONFIG = {
  model: 'claude-opus-4-6',
  cwd: '/tmp',
  maxTurns: 10,
  permissionMode: 'default',
  noTools: false,
  mcpServers: {},
  autoCompactThreshold: 80000,
  verbose: false,
  hooks: {},
};

// ── Config 中的 temperature ──

console.log('Config temperature');

{
  const config = { ...BASE_CONFIG, temperature: 0.7 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, 'temperature=0.7 合法');
}

{
  const config = { ...BASE_CONFIG, temperature: 0 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, 'temperature=0 合法');
}

{
  const config = { ...BASE_CONFIG, temperature: 1 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, 'temperature=1 合法');
}

{
  const config = { ...BASE_CONFIG, temperature: 1.5 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'temperature=1.5 非法');
  assert(result.errors.some(e => e.includes('temperature')), '错误提到 temperature');
}

{
  const config = { ...BASE_CONFIG, temperature: -0.1 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'temperature=-0.1 非法');
}

// ── Config 中的 topP ──

console.log('Config topP');

{
  const config = { ...BASE_CONFIG, topP: 0.9 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, 'topP=0.9 合法');
}

{
  const config = { ...BASE_CONFIG, topP: 1.1 };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'topP=1.1 非法');
}

// ── temperature 未设置（可选字段） ──

console.log('temperature 可选');

{
  const result = ConfigValidator.validate(BASE_CONFIG);
  assertEq(result.valid, true, '无 temperature 合法');
}

// ── ApiParamValidator 交叉验证 ──

console.log('ApiParamValidator 交叉验证');

{
  const result = validateApiParams({ temperature: 0.7 });
  assertEq(result.ok, true, 'API 参数 temperature=0.7 合法');
}

{
  const result = validateApiParams({ topP: 0.9 });
  assertEq(result.ok, true, 'API 参数 topP=0.9 合法');
}

{
  const result = validateApiParams({ temperature: 2 });
  assertEq(result.ok, false, 'API 参数 temperature=2 非法');
}

// ── temperature 类型错误 ──

console.log('temperature 类型错误');

{
  const config = { ...BASE_CONFIG, temperature: 'high' };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'temperature 字符串非法');
}

{
  const config = { ...BASE_CONFIG, topP: true };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'topP 布尔值非法');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
