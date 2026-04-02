/**
 * 测试：ConfigValidator - 配置校验器
 *
 * Cycle 43：配置 schema 校验、类型检查、范围验证、未知键警告
 */

import { ConfigValidator, type ValidationResult } from '../src/services/config_validator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 有效配置 ──

console.log('有效配置');

{
  const config = {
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
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, '完整合法配置');
  assertEq(result.errors.length, 0, '无错误');
  assertEq(result.warnings.length, 0, '无警告');
}

// ── 必填字段缺失 ──

console.log('必填字段缺失');

{
  const result = ConfigValidator.validate({});
  assertEq(result.valid, false, '空对象无效');
  assert(result.errors.length > 0, '有错误信息');
}

{
  const config = { model: 'claude-opus-4-6', cwd: '/tmp' };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, '缺少多个必填字段');
  assert(result.errors.some(e => e.includes('maxTurns')), '提到 maxTurns');
}

// ── 类型错误 ──

console.log('类型错误');

{
  const config = {
    model: 123,
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'model 类型错误');
  assert(result.errors.some(e => e.includes('model')), '错误提到 model');
}

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 'ten',
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'maxTurns 类型错误');
}

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: 'yes',
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'noTools 类型错误');
}

// ── 范围验证 ──

console.log('范围验证');

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 0,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'maxTurns=0 无效');
  assert(result.errors.some(e => e.includes('maxTurns')), '错误提到范围');
}

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: -5,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'maxTurns 负数无效');
}

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: -1,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'autoCompactThreshold 负数无效');
}

{
  // autoCompactThreshold = 0 表示禁用，应该合法
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 0,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, 'autoCompactThreshold=0 合法（禁用）');
}

// ── permissionMode 枚举 ──

console.log('permissionMode 枚举');

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'invalid',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, '无效 permissionMode');
  assert(result.errors.some(e => e.includes('permissionMode')), '错误提到 permissionMode');
}

{
  for (const mode of ['default', 'plan', 'bypassPermissions']) {
    const config = {
      model: 'claude-opus-4-6',
      cwd: '/tmp',
      maxTurns: 10,
      permissionMode: mode,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
    };
    const result = ConfigValidator.validate(config);
    assertEq(result.valid, true, `permissionMode=${mode} 合法`);
  }
}

// ── 未知键警告 ──

console.log('未知键警告');

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
    unknownField: 'value',
    anotherUnknown: 42,
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, '未知键不影响有效性');
  assert(result.warnings.length >= 2, '有未知键警告');
  assert(result.warnings.some(w => w.includes('unknownField')), '提到 unknownField');
}

// ── model 空字符串 ──

console.log('model 空字符串');

{
  const config = {
    model: '',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'model 空字符串无效');
}

// ── cwd 空字符串 ──

console.log('cwd 空字符串');

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'cwd 空字符串无效');
}

// ── mcpServers 结构验证 ──

console.log('mcpServers 结构验证');

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {
      myServer: { command: 'node', args: ['server.js'] },
    },
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, '合法 mcpServers 配置');
}

{
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {
      bad: { args: ['no-command'] },  // 缺少 command
    },
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'mcpServer 缺少 command');
}

// ── null/undefined 输入 ──

console.log('null/undefined 输入');

{
  const result = ConfigValidator.validate(null as any);
  assertEq(result.valid, false, 'null 输入无效');
  assert(result.errors.length > 0, '有错误');
}

{
  const result = ConfigValidator.validate(undefined as any);
  assertEq(result.valid, false, 'undefined 输入无效');
}

// ── baseUrl 可选字段 ──

console.log('baseUrl 可选字段');

{
  const config = {
    model: 'claude-opus-4-6',
    baseUrl: 'https://api.example.com',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, true, 'baseUrl 可选合法');
}

{
  const config = {
    model: 'claude-opus-4-6',
    baseUrl: 123,
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default',
    noTools: false,
    mcpServers: {},
    autoCompactThreshold: 80000,
    verbose: false,
    hooks: {},
  };
  const result = ConfigValidator.validate(config);
  assertEq(result.valid, false, 'baseUrl 类型错误');
}

// ── formatErrors ──

console.log('formatErrors');

{
  const result = ConfigValidator.validate({});
  const formatted = ConfigValidator.formatErrors(result);
  assert(typeof formatted === 'string', '返回字符串');
  assert(formatted.length > 0, '非空');
}

{
  const config = {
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
  const formatted = ConfigValidator.formatErrors(ConfigValidator.validate(config));
  assert(formatted.includes('有效') || formatted.includes('valid') || formatted === '', '有效配置无错误');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
