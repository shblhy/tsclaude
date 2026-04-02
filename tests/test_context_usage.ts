// 上下文窗口使用分析测试
// 运行方式：npx tsx tests/test_context_usage.ts
//
// 测试 estimateTokens 和 analyzeContextUsage 函数

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import {
  estimateTokens,
  analyzeContextUsage,
  type ContextUsageReport,
} from '../src/services/context_usage.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: estimateTokens 基本估算
{
  const tokens = estimateTokens('Hello, world!');
  assert('估算-非零', tokens > 0);
  assert('估算-合理范围', tokens >= 2 && tokens <= 10);
}

// Test 2: estimateTokens 空字符串
{
  assert('估算-空字符串', estimateTokens('') === 0);
}

// Test 3: estimateTokens 长文本
{
  const longText = 'a '.repeat(1000);
  const tokens = estimateTokens(longText);
  assert('估算-长文本合理', tokens >= 400 && tokens <= 1500);
}

// Test 4: analyzeContextUsage 基本结构
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'Hello' },
    { role: 'assistant', content: 'Hi there!' },
  ];
  const report = analyzeContextUsage('You are helpful.', messages);
  assert('报告-systemTokens>0', report.systemTokens > 0);
  assert('报告-messageTokens>0', report.messageTokens > 0);
  assert('报告-totalTokens>0', report.totalTokens > 0);
  assert('报告-messageCount=2', report.messageCount === 2);
  assert('报告-totalTokens=sum', report.totalTokens === report.systemTokens + report.messageTokens);
}

// Test 5: 空消息
{
  const report = analyzeContextUsage('System prompt', []);
  assert('空消息-system>0', report.systemTokens > 0);
  assert('空消息-message=0', report.messageTokens === 0);
  assert('空消息-count=0', report.messageCount === 0);
}

// Test 6: 多条消息的 breakdown
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'Short question' },
    { role: 'assistant', content: 'A very long answer that contains a lot of detailed information about the topic at hand, including multiple paragraphs of explanation and code examples and references to documentation.' },
    { role: 'user', content: 'Follow up' },
    { role: 'assistant', content: 'OK' },
  ];
  const report = analyzeContextUsage('System', messages);
  assert('breakdown-4条消息', report.messageCount === 4);
  assert('breakdown-有turnBreakdown', report.turnBreakdown.length > 0);
  // 长消息应该比短消息占更多 token
  const turns = report.turnBreakdown;
  const longTurn = turns.find(t => t.tokens > 20);
  assert('breakdown-长消息被识别', longTurn !== undefined);
}

// Test 7: 消息包含数组 content
{
  const messages: MessageParam[] = [
    {
      role: 'user',
      content: [
        { type: 'text', text: 'Question about this file' },
      ],
    },
    { role: 'assistant', content: 'Answer' },
  ];
  const report = analyzeContextUsage('System', messages);
  assert('数组content-不报错', report.messageCount === 2);
  assert('数组content-tokens>0', report.messageTokens > 0);
}

// Test 8: 工具结果消息（content 是 tool_result 数组）
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'Read this file' },
    { role: 'assistant', content: 'Let me read it.' },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'id1', content: 'file contents here with lots of text' },
      ] as any,
    },
  ];
  const report = analyzeContextUsage('System', messages);
  assert('工具结果-tokens>0', report.toolResultTokens > 0);
}

// Test 9: 百分比计算
{
  const report = analyzeContextUsage(
    'A moderately long system prompt with instructions',
    [
      { role: 'user', content: 'question' },
      { role: 'assistant', content: 'answer' },
    ],
  );
  assert('百分比-systemPct在0-100', report.systemPct >= 0 && report.systemPct <= 100);
  assert('百分比-messagePct在0-100', report.messagePct >= 0 && report.messagePct <= 100);
  assert('百分比-总和约100', Math.abs(report.systemPct + report.messagePct - 100) < 2);
}

console.log(`\ncontext_usage tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
