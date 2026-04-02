/**
 * 测试：CompletionEngine - 命令补全引擎
 *
 * Cycle 34：斜杠命令补全、工具名补全、可扩展补全源
 */

import { CompletionEngine, type CompletionItem } from '../src/services/completion_engine.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 斜杠命令补全 ──

console.log('斜杠命令补全');

{
  const engine = new CompletionEngine();
  engine.addCommands([
    { name: '/help', description: '帮助' },
    { name: '/history', description: '历史' },
    { name: '/compact', description: '压缩' },
    { name: '/clear', description: '清空' },
    { name: '/context', description: '上下文' },
  ]);

  const results = engine.complete('/h');
  assert(results.length >= 2, '/h 匹配多个命令');
  assert(results.some(r => r.text === '/help'), '包含 /help');
  assert(results.some(r => r.text === '/history'), '包含 /history');
}

{
  const engine = new CompletionEngine();
  engine.addCommands([
    { name: '/help', description: '帮助' },
    { name: '/compact', description: '压缩' },
  ]);

  const results = engine.complete('/c');
  assertEq(results.length, 1, '/c 只匹配 /compact');
  assertEq(results[0].text, '/compact', '匹配 /compact');
}

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/help', description: '帮助' }]);

  const results = engine.complete('/x');
  assertEq(results.length, 0, '/x 无匹配');
}

// ── 完整匹配 ──

console.log('完整匹配');

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/help', description: '帮助' }]);

  const results = engine.complete('/help');
  assertEq(results.length, 1, '/help 精确匹配');
}

// ── 空输入 ──

console.log('空输入');

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/help', description: '帮助' }]);

  const results = engine.complete('');
  assertEq(results.length, 0, '空输入不补全');
}

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/help', description: '帮助' }]);

  const results = engine.complete('/');
  assert(results.length >= 1, '/ 列出所有命令');
}

// ── 大小写不敏感 ──

console.log('大小写不敏感');

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/Help', description: '帮助' }]);

  const results = engine.complete('/h');
  assertEq(results.length, 1, '小写输入匹配大写命令');
}

// ── 工具名补全 ──

console.log('工具名补全');

{
  const engine = new CompletionEngine();
  engine.addTools(['Read', 'Write', 'Edit', 'Grep', 'Glob', 'Bash']);

  // 工具名补全只在特定上下文中触发（如 @工具名）
  const results = engine.complete('@Re');
  assertEq(results.length, 1, '@Re 匹配 Read');
  assertEq(results[0].text, '@Read', '补全为 @Read');
}

{
  const engine = new CompletionEngine();
  engine.addTools(['Read', 'Write', 'Edit', 'Grep', 'Glob']);

  const results = engine.complete('@G');
  assertEq(results.length, 2, '@G 匹配 Grep 和 Glob');
}

// ── 自定义补全源 ──

console.log('自定义补全源');

{
  const engine = new CompletionEngine();
  engine.addSource('model', (prefix) => {
    const models = ['sonnet', 'opus', 'haiku'];
    return models
      .filter(m => m.startsWith(prefix.toLowerCase()))
      .map(m => ({ text: m, description: `Claude ${m}`, kind: 'model' as const }));
  });

  const results = engine.complete('so', 'model');
  assertEq(results.length, 1, '自定义源匹配 sonnet');
  assertEq(results[0].text, 'sonnet', 'text=sonnet');
}

// ── 结果类型 ──

console.log('结果类型');

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/help', description: '帮助信息' }]);

  const results = engine.complete('/h');
  assertEq(results[0].kind, 'command', 'kind=command');
  assertEq(results[0].description, '帮助信息', '描述正确');
}

// ── 清空 ──

console.log('清空');

{
  const engine = new CompletionEngine();
  engine.addCommands([{ name: '/help', description: '帮助' }]);
  engine.clear();
  const results = engine.complete('/h');
  assertEq(results.length, 0, '清空后无结果');
}

// ── 排序：前缀匹配优先 ──

console.log('排序');

{
  const engine = new CompletionEngine();
  engine.addCommands([
    { name: '/history', description: '' },
    { name: '/help', description: '' },
    { name: '/halt', description: '' },
  ]);

  const results = engine.complete('/h');
  // 应按字母顺序排列
  assertEq(results[0].text, '/halt', '字母序第一');
  assertEq(results[1].text, '/help', '字母序第二');
  assertEq(results[2].text, '/history', '字母序第三');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
