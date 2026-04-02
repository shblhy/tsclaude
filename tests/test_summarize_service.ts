/**
 * 测试：SummarizeService - AI 对话摘要服务
 *
 * Cycle 49：构建摘要 prompt、提取对话内容、替换历史
 */

import { SummarizeService } from '../src/services/summarize_service.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── buildSummarizePrompt ──

console.log('buildSummarizePrompt');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '请帮我写一个排序函数' },
    { role: 'assistant', content: '好的，这是一个快速排序实现...' },
    { role: 'user', content: '改成冒泡排序' },
    { role: 'assistant', content: '已修改为冒泡排序...' },
  ];

  const prompt = SummarizeService.buildSummarizePrompt(messages);
  assert(typeof prompt === 'string', '返回字符串');
  assert(prompt.length > 0, '非空');
  assert(prompt.includes('排序'), '包含对话内容');
  assert(prompt.includes('总结') || prompt.includes('摘要'), '包含摘要指令');
}

{
  const messages: MessageParam[] = [];
  const prompt = SummarizeService.buildSummarizePrompt(messages);
  assert(prompt.includes('空') || prompt.includes('无'), '空对话有提示');
}

// ── extractTextContent ──

console.log('extractTextContent');

{
  const messages: MessageParam[] = [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi there' },
  ];
  const text = SummarizeService.extractTextContent(messages);
  assert(text.includes('hello'), '包含用户消息');
  assert(text.includes('hi there'), '包含助手消息');
}

{
  // 带工具调用的复杂消息
  const messages: MessageParam[] = [
    { role: 'user', content: '读取文件' },
    { role: 'assistant', content: [
      { type: 'text', text: '我来读取文件' },
      { type: 'tool_use', id: 't1', name: 'Read', input: { path: '/tmp/a.ts' } },
    ] as any },
    { role: 'user', content: [
      { type: 'tool_result', tool_use_id: 't1', content: '文件内容...' },
    ] as any },
  ];
  const text = SummarizeService.extractTextContent(messages);
  assert(text.includes('读取文件'), '包含用户文本');
  assert(text.includes('我来读取文件'), '包含助手文本');
}

// ── createSummaryMessages ──

console.log('createSummaryMessages');

{
  const summary = '本次对话讨论了排序算法的实现，包括快速排序和冒泡排序。';
  const messages = SummarizeService.createSummaryMessages(summary);

  assert(Array.isArray(messages), '返回数组');
  assert(messages.length >= 2, '至少两条消息');
  assert(messages[0].role === 'user', '第一条是 user');
  assert(messages[1].role === 'assistant', '第二条是 assistant');

  const userContent = typeof messages[0].content === 'string' ? messages[0].content : '';
  assert(userContent.includes('摘要') || userContent.includes('之前'), '用户消息说明这是摘要');

  const assistContent = typeof messages[1].content === 'string' ? messages[1].content : '';
  assert(assistContent.includes('排序'), '助手消息包含摘要内容');
}

// ── estimateTokenSavings ──

console.log('estimateTokenSavings');

{
  const original: MessageParam[] = [
    { role: 'user', content: 'a'.repeat(1000) },
    { role: 'assistant', content: 'b'.repeat(2000) },
    { role: 'user', content: 'c'.repeat(500) },
    { role: 'assistant', content: 'd'.repeat(1500) },
  ];
  const summary = '简短摘要';

  const savings = SummarizeService.estimateTokenSavings(original, summary);
  assert(savings.originalChars > 0, '原始字符数 > 0');
  assert(savings.summaryChars > 0, '摘要字符数 > 0');
  assert(savings.savedChars > 0, '节省字符数 > 0');
  assert(savings.savedPercent > 0, '节省百分比 > 0');
  assert(savings.savedPercent <= 100, '百分比 <= 100');
}

{
  const original: MessageParam[] = [];
  const savings = SummarizeService.estimateTokenSavings(original, '');
  assertEq(savings.originalChars, 0, '空消息 0 字符');
}

// ── formatSavingsReport ──

console.log('formatSavingsReport');

{
  const savings = {
    originalChars: 5000,
    summaryChars: 200,
    savedChars: 4800,
    savedPercent: 96,
  };
  const report = SummarizeService.formatSavingsReport(savings);
  assert(typeof report === 'string', '返回字符串');
  assert(report.includes('96'), '包含百分比');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
