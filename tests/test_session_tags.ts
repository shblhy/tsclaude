/**
 * 测试：SessionTags - 会话标签系统
 *
 * Cycle 24：支持给会话打标签、自动标签推断、标签过滤
 */

import { SessionTags, autoSuggestTags } from '../src/services/session_tags.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本操作 ──

console.log('基本操作');

{
  const tags = new SessionTags();
  assertEq(tags.list().length, 0, '初始为空');
  assertEq(tags.has('debug'), false, '不存在标签');
}

{
  const tags = new SessionTags();
  tags.add('debug');
  assert(tags.has('debug'), 'add 后 has 返回 true');
  assertEq(tags.list().length, 1, '1 个标签');
  assertEq(tags.list()[0], 'debug', '标签为 debug');
}

{
  const tags = new SessionTags();
  tags.add('debug');
  tags.add('refactor');
  tags.add('debug'); // 重复
  assertEq(tags.list().length, 2, '重复不增加');
}

// ── 删除标签 ──

console.log('删除标签');

{
  const tags = new SessionTags();
  tags.add('debug');
  tags.add('refactor');
  const removed = tags.remove('debug');
  assertEq(removed, true, '删除成功返回 true');
  assertEq(tags.has('debug'), false, '已删除');
  assertEq(tags.list().length, 1, '剩 1 个');
}

{
  const tags = new SessionTags();
  const removed = tags.remove('nonexistent');
  assertEq(removed, false, '删除不存在标签返回 false');
}

// ── 清空 ──

console.log('清空');

{
  const tags = new SessionTags();
  tags.add('a');
  tags.add('b');
  tags.clear();
  assertEq(tags.list().length, 0, '清空后为空');
}

// ── 标签名规范化 ──

console.log('标签名规范化');

{
  const tags = new SessionTags();
  tags.add('  Debug  ');
  assert(tags.has('debug'), '自动 trim + lowercase');
  assertEq(tags.list()[0], 'debug', '存储为小写');
}

{
  const tags = new SessionTags();
  tags.add('');
  assertEq(tags.list().length, 0, '空字符串不添加');
}

{
  const tags = new SessionTags();
  tags.add('   ');
  assertEq(tags.list().length, 0, '空白字符串不添加');
}

// ── toggle ──

console.log('toggle');

{
  const tags = new SessionTags();
  const r1 = tags.toggle('debug');
  assertEq(r1, true, 'toggle 不存在 → 添加，返回 true');
  assert(tags.has('debug'), '已添加');

  const r2 = tags.toggle('debug');
  assertEq(r2, false, 'toggle 已存在 → 删除，返回 false');
  assert(!tags.has('debug'), '已删除');
}

// ── 序列化/反序列化 ──

console.log('序列化/反序列化');

{
  const tags = new SessionTags();
  tags.add('debug');
  tags.add('refactor');
  tags.add('urgent');

  const json = tags.toJSON();
  assert(Array.isArray(json), 'toJSON 返回数组');
  assertEq(json.length, 3, '3 个标签');

  const restored = SessionTags.fromJSON(json);
  assert(restored.has('debug'), '恢复 debug');
  assert(restored.has('refactor'), '恢复 refactor');
  assert(restored.has('urgent'), '恢复 urgent');
}

{
  const restored = SessionTags.fromJSON([]);
  assertEq(restored.list().length, 0, '空数组恢复为空');
}

{
  // 容错：非数组输入
  const restored = SessionTags.fromJSON('invalid' as any);
  assertEq(restored.list().length, 0, '非法输入恢复为空');
}

// ── 匹配过滤 ──

console.log('匹配过滤');

{
  const tags = new SessionTags();
  tags.add('debug');
  tags.add('refactor');
  tags.add('typescript');

  assert(tags.matchesAny(['debug']), 'matchesAny: 包含 debug');
  assert(tags.matchesAny(['python', 'debug']), 'matchesAny: 只要一个匹配');
  assert(!tags.matchesAny(['python', 'rust']), 'matchesAny: 都不匹配');
  assertEq(tags.matchesAny([]), false, 'matchesAny: 空列表返回 false');

  assert(tags.matchesAll(['debug', 'refactor']), 'matchesAll: 两个都有');
  assert(!tags.matchesAll(['debug', 'python']), 'matchesAll: python 缺失');
  assert(tags.matchesAll([]), true, 'matchesAll: 空列表返回 true');
}

// ── 自动标签推断 ──

console.log('自动标签推断');

{
  // 基于工具调用推断
  const toolCounts = new Map<string, number>([
    ['Read', 5],
    ['Edit', 3],
    ['Bash', 2],
  ]);
  const suggested = autoSuggestTags({ toolCounts });
  assert(suggested.includes('coding'), '有 Edit → coding');
}

{
  // 基于用户请求文本推断
  const suggested = autoSuggestTags({
    userRequests: ['帮我修复这个 bug', '这个测试为什么失败了'],
  });
  assert(suggested.includes('bugfix'), '提到 bug → bugfix');
  assert(suggested.includes('testing'), '提到测试 → testing');
}

{
  const suggested = autoSuggestTags({
    userRequests: ['帮我重构这个模块'],
  });
  assert(suggested.includes('refactor'), '提到重构 → refactor');
}

{
  const suggested = autoSuggestTags({
    userRequests: ['添加一个新功能：用户注册'],
  });
  assert(suggested.includes('feature'), '提到新功能 → feature');
}

{
  // 空输入
  const suggested = autoSuggestTags({});
  assert(Array.isArray(suggested), '空输入返回数组');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
