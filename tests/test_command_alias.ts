/**
 * 测试：CommandAlias - 命令别名系统
 *
 * Cycle 27：短命令别名映射、默认别名、解析、序列化
 */

import { CommandAliasRegistry, DEFAULT_ALIASES } from '../src/services/command_alias.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 默认别名 ──

console.log('默认别名');

{
  assert(Object.keys(DEFAULT_ALIASES).length > 0, '有默认别名');
  assert('c' in DEFAULT_ALIASES, 'c 是默认别名');
  assert('q' in DEFAULT_ALIASES, 'q 是默认别名');
}

// ── 基本解析 ──

console.log('基本解析');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');
  registry.set('e', '/edit');

  assertEq(registry.resolve('r'), '/read', 'r → /read');
  assertEq(registry.resolve('e'), '/edit', 'e → /edit');
  assertEq(registry.resolve('unknown'), undefined, '未知别名返回 undefined');
}

// ── 带参数解析 ──

console.log('带参数解析');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');

  const result = registry.expandInput('/r src/main.ts');
  assertEq(result, '/read src/main.ts', '/r 展开为 /read 保留参数');
}

{
  const registry = new CommandAliasRegistry();
  registry.set('h', '/help');

  const result = registry.expandInput('/h');
  assertEq(result, '/help', '/h 展开为 /help');
}

{
  const registry = new CommandAliasRegistry();
  const result = registry.expandInput('/unknown stuff');
  assertEq(result, '/unknown stuff', '无匹配则原样返回');
}

{
  const registry = new CommandAliasRegistry();
  const result = registry.expandInput('just text');
  assertEq(result, 'just text', '非 / 开头原样返回');
}

// ── 添加和删除 ──

console.log('添加和删除');

{
  const registry = new CommandAliasRegistry();
  registry.set('x', '/exit');
  assert(registry.has('x'), 'has 返回 true');
  assertEq(registry.resolve('x'), '/exit', '可解析');

  const removed = registry.remove('x');
  assertEq(removed, true, '删除成功');
  assert(!registry.has('x'), '删除后 has 返回 false');
  assertEq(registry.resolve('x'), undefined, '删除后不可解析');
}

{
  const registry = new CommandAliasRegistry();
  assertEq(registry.remove('nonexistent'), false, '删除不存在别名返回 false');
}

// ── 别名覆盖 ──

console.log('别名覆盖');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');
  registry.set('r', '/review');
  assertEq(registry.resolve('r'), '/review', '覆盖后新值');
}

// ── list ──

console.log('list');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');
  registry.set('e', '/edit');
  registry.set('b', '/bash');

  const list = registry.list();
  assertEq(list.length, 3, '3 个别名');
  // 按别名排序
  assertEq(list[0].alias, 'b', '排序第一');
  assertEq(list[0].command, '/bash', '第一个的命令');
}

// ── 大小写不敏感 ──

console.log('大小写');

{
  const registry = new CommandAliasRegistry();
  registry.set('R', '/read');
  assert(registry.has('r'), '大写设置，小写查询');
  assertEq(registry.resolve('R'), '/read', '大写查询也行');
}

// ── 序列化 ──

console.log('序列化');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');
  registry.set('e', '/edit');

  const json = registry.toJSON();
  assert(typeof json === 'object', 'toJSON 返回对象');
  assertEq(json['r'], '/read', 'json.r = /read');

  const restored = CommandAliasRegistry.fromJSON(json);
  assertEq(restored.resolve('r'), '/read', '恢复 r');
  assertEq(restored.resolve('e'), '/edit', '恢复 e');
}

{
  const restored = CommandAliasRegistry.fromJSON(null as any);
  assertEq(restored.list().length, 0, 'null 输入恢复为空');
}

{
  const restored = CommandAliasRegistry.fromJSON('invalid' as any);
  assertEq(restored.list().length, 0, '非法输入恢复为空');
}

// ── 带默认别名初始化 ──

console.log('带默认别名初始化');

{
  const registry = CommandAliasRegistry.withDefaults();
  assert(registry.has('c'), '默认别名 c');
  assert(registry.has('q'), '默认别名 q');
  assert(registry.list().length > 0, '有默认别名');
}

// ── 格式化输出 ──

console.log('格式化输出');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');
  registry.set('e', '/edit');

  const text = registry.formatList();
  assert(text.includes('r'), '包含 r');
  assert(text.includes('/read'), '包含 /read');
  assert(text.includes('e'), '包含 e');
}

{
  const registry = new CommandAliasRegistry();
  const text = registry.formatList();
  assert(text.includes('暂无') || text.includes('无') || text.includes('空'), '空时有提示');
}

// ── expandInput 不处理非斜杠开头 ──

console.log('expandInput 边界');

{
  const registry = new CommandAliasRegistry();
  registry.set('r', '/read');
  assertEq(registry.expandInput(''), '', '空字符串');
  assertEq(registry.expandInput('hello'), 'hello', '普通文本不处理');
  assertEq(registry.expandInput('/'), '/', '单斜杠不处理');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
