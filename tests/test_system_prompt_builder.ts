/**
 * 测试：SystemPromptBuilder - 系统提示词构建器
 *
 * Cycle 56：模块化构建、sections 管理、token 估算、格式化
 */

import { SystemPromptBuilder, type PromptSection } from '../src/services/system_prompt_builder.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本构建 ──

console.log('基本构建');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'identity', title: '身份', content: '你是 AI 助手' });
  builder.addSection({ id: 'tools', title: '工具', content: '可用工具: Read, Write' });

  const prompt = builder.build();
  assert(prompt.includes('AI 助手'), '包含身份');
  assert(prompt.includes('Read'), '包含工具');
}

// ── section 顺序 ──

console.log('section 顺序');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'a', title: 'A', content: 'aaa', priority: 10 });
  builder.addSection({ id: 'b', title: 'B', content: 'bbb', priority: 1 });
  builder.addSection({ id: 'c', title: 'C', content: 'ccc', priority: 5 });

  const prompt = builder.build();
  const aIdx = prompt.indexOf('aaa');
  const bIdx = prompt.indexOf('bbb');
  const cIdx = prompt.indexOf('ccc');
  assert(aIdx < cIdx, 'A(10) 在 C(5) 前');
  assert(cIdx < bIdx, 'C(5) 在 B(1) 前');
}

// ── 覆盖 section ──

console.log('覆盖 section');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'identity', title: '身份', content: '版本1' });
  builder.addSection({ id: 'identity', title: '身份', content: '版本2' });

  const prompt = builder.build();
  assert(!prompt.includes('版本1'), '旧版本被覆盖');
  assert(prompt.includes('版本2'), '新版本保留');
}

// ── 移除 section ──

console.log('移除 section');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'a', title: 'A', content: 'aaa' });
  builder.addSection({ id: 'b', title: 'B', content: 'bbb' });

  assertEq(builder.removeSection('a'), true, '移除成功');
  assertEq(builder.removeSection('nonexistent'), false, '不存在返回 false');

  const prompt = builder.build();
  assert(!prompt.includes('aaa'), 'A 被移除');
  assert(prompt.includes('bbb'), 'B 保留');
}

// ── getSectionIds ──

console.log('getSectionIds');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'identity', title: '身份', content: 'x' });
  builder.addSection({ id: 'tools', title: '工具', content: 'y' });
  builder.addSection({ id: 'rules', title: '规则', content: 'z' });

  const ids = builder.getSectionIds();
  assertEq(ids.length, 3, '3 个 section');
  assert(ids.includes('identity'), '包含 identity');
  assert(ids.includes('tools'), '包含 tools');
}

// ── token 估算 ──

console.log('token 估算');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'a', title: 'A', content: 'x'.repeat(400) });

  const tokens = builder.estimateTokens();
  assert(tokens > 50, '有估算值');
  assert(tokens < 500, '估算合理');
}

{
  const builder = new SystemPromptBuilder();
  assertEq(builder.estimateTokens(), 0, '空构建器 0 token');
}

// ── 条件 section ──

console.log('条件 section');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'a', title: 'A', content: '始终', enabled: true });
  builder.addSection({ id: 'b', title: 'B', content: '禁用', enabled: false });

  const prompt = builder.build();
  assert(prompt.includes('始终'), '启用的保留');
  assert(!prompt.includes('禁用'), '禁用的排除');
}

// ── 空构建 ──

console.log('空构建');

{
  const builder = new SystemPromptBuilder();
  const prompt = builder.build();
  assertEq(prompt, '', '空构建返回空');
}

// ── clone ──

console.log('clone');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'a', title: 'A', content: 'original' });

  const cloned = builder.clone();
  cloned.addSection({ id: 'b', title: 'B', content: 'new' });

  assert(!builder.build().includes('new'), '原始不受影响');
  assert(cloned.build().includes('original'), '克隆包含原始');
  assert(cloned.build().includes('new'), '克隆包含新增');
}

// ── formatDebug ──

console.log('formatDebug');

{
  const builder = new SystemPromptBuilder();
  builder.addSection({ id: 'a', title: 'A', content: 'x'.repeat(100) });
  builder.addSection({ id: 'b', title: 'B', content: 'short' });

  const debug = builder.formatDebug();
  assert(typeof debug === 'string', '返回字符串');
  assert(debug.includes('A'), '包含 section 名');
  assert(debug.includes('B'), '包含 section 名');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
