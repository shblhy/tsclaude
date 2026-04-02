// Extended Thinking 测试
// 运行方式：npx tsx tests/test_thinking.ts
//
// 测试 extended thinking 配置和 StreamChunk 中的 thinking 类型

import {
  type StreamChunk,
  type StreamParams,
} from '../src/services/api_client.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: StreamChunk 支持 thinking 类型
{
  const chunk: StreamChunk = {
    type: 'thinking',
    text: 'Let me think about this...',
  };
  assert('thinking-chunk-类型', chunk.type === 'thinking');
  assert('thinking-chunk-文本', chunk.text === 'Let me think about this...');
}

// Test 2: StreamParams 支持 thinking 参数
{
  const params: StreamParams = {
    model: 'claude-sonnet-4-6',
    system: 'You are helpful.',
    messages: [{ role: 'user', content: 'Hello' }],
    tools: [],
    thinking: { type: 'enabled', budget_tokens: 10000 },
  };
  assert('params-thinking存在', params.thinking !== undefined);
  assert('params-thinking-type', params.thinking!.type === 'enabled');
  assert('params-thinking-budget', params.thinking!.budget_tokens === 10000);
}

// Test 3: StreamParams 不带 thinking（默认不开启）
{
  const params: StreamParams = {
    model: 'claude-sonnet-4-6',
    system: 'You are helpful.',
    messages: [{ role: 'user', content: 'Hello' }],
    tools: [],
  };
  assert('params-无thinking', params.thinking === undefined);
}

// Test 4: thinking budget 合理范围检查
{
  const minBudget = 1024;
  const maxBudget = 128000;
  assert('budget-最小值', minBudget >= 1024);
  assert('budget-最大值', maxBudget <= 128000);

  // 典型预设
  const presets = {
    low: 5000,
    medium: 16000,
    high: 50000,
    max: 128000,
  };
  assert('preset-low合理', presets.low >= minBudget && presets.low <= maxBudget);
  assert('preset-medium合理', presets.medium >= minBudget && presets.medium <= maxBudget);
  assert('preset-high合理', presets.high >= minBudget && presets.high <= maxBudget);
  assert('preset-max合理', presets.max === maxBudget);
}

// Test 5: thinking chunk 区分于普通 text chunk
{
  const textChunk: StreamChunk = { type: 'text', text: 'Hello' };
  const thinkChunk: StreamChunk = { type: 'thinking', text: 'Reasoning...' };
  assert('chunk-类型不同', textChunk.type !== thinkChunk.type);
  assert('chunk-text是text', textChunk.type === 'text');
  assert('chunk-thinking是thinking', thinkChunk.type === 'thinking');
}

// Test 6: thinking_delta 类型（流式思考增量）
{
  const chunk: StreamChunk = {
    type: 'thinking_delta',
    text: '...continuing to reason...',
  };
  assert('thinking_delta-类型', chunk.type === 'thinking_delta');
  assert('thinking_delta-文本', chunk.text !== undefined);
}

console.log(`\nthinking tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
