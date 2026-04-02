/**
 * 测试：ModelAliasResolver - 模型别名解析
 *
 * Cycle 28：友好名称 → 完整模型 ID，版本管理，弃用检测
 */

import {
  ModelAliasResolver,
  resolveModelAlias,
  getModelFamily,
  isDeprecatedModel,
  getModelDisplayName,
} from '../src/services/model_alias.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 便捷函数 ──

console.log('resolveModelAlias 便捷函数');

{
  const id = resolveModelAlias('sonnet');
  assert(id.includes('claude') && id.includes('sonnet'), 'sonnet 解析为完整 ID');
}

{
  const id = resolveModelAlias('opus');
  assert(id.includes('claude') && id.includes('opus'), 'opus 解析为完整 ID');
}

{
  const id = resolveModelAlias('haiku');
  assert(id.includes('claude') && id.includes('haiku'), 'haiku 解析为完整 ID');
}

{
  // 已经是完整 ID，原样返回
  const id = resolveModelAlias('claude-sonnet-4-20250514');
  assertEq(id, 'claude-sonnet-4-20250514', '完整 ID 原样返回');
}

{
  // 未知名称原样返回
  const id = resolveModelAlias('gpt-4o');
  assertEq(id, 'gpt-4o', '未知模型原样返回');
}

// ── 大小写不敏感 ──

console.log('大小写不敏感');

{
  const a = resolveModelAlias('SONNET');
  const b = resolveModelAlias('sonnet');
  assertEq(a, b, 'SONNET 和 sonnet 解析结果相同');
}

{
  const a = resolveModelAlias('Opus');
  const b = resolveModelAlias('opus');
  assertEq(a, b, 'Opus 和 opus 相同');
}

// ── ModelAliasResolver 类 ──

console.log('ModelAliasResolver');

{
  const resolver = new ModelAliasResolver();

  // 注册自定义别名
  resolver.register('fast', 'claude-haiku-4-5-20251001');
  assertEq(resolver.resolve('fast'), 'claude-haiku-4-5-20251001', '自定义别名');
}

{
  const resolver = new ModelAliasResolver();
  const aliases = resolver.listAliases();
  assert(aliases.length > 0, '有内置别名');
  assert(aliases.some(a => a.alias === 'sonnet'), '包含 sonnet');
  assert(aliases.some(a => a.alias === 'opus'), '包含 opus');
  assert(aliases.some(a => a.alias === 'haiku'), '包含 haiku');
}

// ── getModelFamily ──

console.log('getModelFamily');

{
  assertEq(getModelFamily('claude-sonnet-4-20250514'), 'sonnet', 'sonnet 家族');
  assertEq(getModelFamily('claude-opus-4-20250514'), 'opus', 'opus 家族');
  assertEq(getModelFamily('claude-haiku-4-5-20251001'), 'haiku', 'haiku 家族');
  assertEq(getModelFamily('claude-3-5-sonnet-20241022'), 'sonnet', '3.5 sonnet 家族');
  assertEq(getModelFamily('gpt-4o'), 'unknown', '未知家族');
}

// ── isDeprecatedModel ──

console.log('isDeprecatedModel');

{
  assertEq(isDeprecatedModel('claude-3-opus-20240229'), true, '3 opus 已弃用');
  assertEq(isDeprecatedModel('claude-3-sonnet-20240229'), true, '3 sonnet 已弃用');
  assertEq(isDeprecatedModel('claude-3-haiku-20240307'), true, '3 haiku 已弃用');
  assertEq(isDeprecatedModel('claude-sonnet-4-20250514'), false, '4 sonnet 未弃用');
  assertEq(isDeprecatedModel('claude-opus-4-20250514'), false, '4 opus 未弃用');
  assertEq(isDeprecatedModel('gpt-4o'), false, '非 Claude 模型不标记弃用');
}

// ── getModelDisplayName ──

console.log('getModelDisplayName');

{
  const name = getModelDisplayName('claude-sonnet-4-20250514');
  assert(name.includes('Sonnet') || name.includes('sonnet'), '显示名包含 Sonnet');
}

{
  const name = getModelDisplayName('gpt-4o');
  assertEq(name, 'gpt-4o', '未知模型显示原始 ID');
}

// ── 多别名映射 ──

console.log('多别名映射');

{
  // s4, sonnet4 也应该能解析
  const a = resolveModelAlias('sonnet');
  const b = resolveModelAlias('s');
  assertEq(a, b, 's 和 sonnet 相同');
}

{
  const a = resolveModelAlias('opus');
  const b = resolveModelAlias('o');
  assertEq(a, b, 'o 和 opus 相同');
}

{
  const a = resolveModelAlias('haiku');
  const b = resolveModelAlias('h');
  assertEq(a, b, 'h 和 haiku 相同');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
