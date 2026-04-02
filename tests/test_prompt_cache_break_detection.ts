/**
 * Prompt Cache 断点检测测试
 * 测试缓存断点检测器是否能正确检测 cache read token 下降，并诊断原因
 *
 * 运行方式：npx tsx tests/test_prompt_cache_break_detection.ts
 */
import {
  PromptCacheBreakDetector,
  type PromptSnapshot,
  type CacheBreakResult,
} from '../src/services/prompt_cache_break_detection.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

const detector = new PromptCacheBreakDetector();

// 测试 1：首次调用不触发断点（无历史数据对比）
{
  const snap: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash', 'read'],
    source: 'repl_main_thread',
  };
  detector.recordSnapshot(snap);
  const result = detector.checkCacheBreak('repl_main_thread', 5000, 200);
  assert('首次调用-无断点', result === null, result?.reason);
}

// 测试 2：连续调用 cache read 稳定 → 不触发断点
{
  const d2 = new PromptCacheBreakDetector();
  const snap: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash', 'read'],
    source: 'repl_main_thread',
  };
  d2.recordSnapshot(snap);
  d2.checkCacheBreak('repl_main_thread', 5000, 200); // 首轮，建立基准
  d2.recordSnapshot(snap);                            // 第二轮，snapshot 不变
  const result = d2.checkCacheBreak('repl_main_thread', 4950, 100); // 仅下降 1%
  assert('稳定-无断点', result === null, result?.reason);
}

// 测试 3：系统提示变更 → 检测到断点并标注原因
{
  const d3 = new PromptCacheBreakDetector();
  const snap1: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash', 'read'],
    source: 'repl_main_thread',
  };
  d3.recordSnapshot(snap1);
  d3.checkCacheBreak('repl_main_thread', 5000, 200);

  const snap2: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个全新的 AI 助手，具有更强能力。这里有大量的新内容来确保哈希变化。',
    toolNames: ['bash', 'read'],
    source: 'repl_main_thread',
  };
  d3.recordSnapshot(snap2);
  const result = d3.checkCacheBreak('repl_main_thread', 500, 4800);
  assert('系统提示变更-有断点', result !== null, '期望检测到断点');
  assert('系统提示变更-原因含系统提示', result?.reason?.includes('系统提示') ?? false, result?.reason);
}

// 测试 4：工具列表变更 → 检测到断点
{
  const d4 = new PromptCacheBreakDetector();
  const snap1: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash', 'read'],
    source: 'repl_main_thread',
  };
  d4.recordSnapshot(snap1);
  d4.checkCacheBreak('repl_main_thread', 5000, 200);

  const snap2: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash', 'read', 'write', 'glob', 'grep'], // 增加 3 个工具
    source: 'repl_main_thread',
  };
  d4.recordSnapshot(snap2);
  const result = d4.checkCacheBreak('repl_main_thread', 400, 5100);
  assert('工具变更-有断点', result !== null, '期望检测到断点');
  assert('工具变更-原因含工具', result?.reason?.includes('工具') ?? false, result?.reason);
}

// 测试 5：模型变更 → 检测到断点
{
  const d5 = new PromptCacheBreakDetector();
  const snap1: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d5.recordSnapshot(snap1);
  d5.checkCacheBreak('repl_main_thread', 5000, 200);

  const snap2: PromptSnapshot = {
    model: 'claude-opus-4-5', // 切换模型
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d5.recordSnapshot(snap2);
  const result = d5.checkCacheBreak('repl_main_thread', 300, 5000);
  assert('模型变更-有断点', result !== null, '期望检测到断点');
  assert('模型变更-原因含模型', result?.reason?.includes('模型') ?? false, result?.reason);
}

// 测试 6：cache read token 未充分下降 → 不触发断点（<5% 下降）
{
  const d6 = new PromptCacheBreakDetector();
  const snap: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d6.recordSnapshot(snap);
  d6.checkCacheBreak('repl_main_thread', 10000, 200);
  d6.recordSnapshot(snap);
  // 仅下降 3%，不触发断点
  const result = d6.checkCacheBreak('repl_main_thread', 9700, 200);
  assert('小幅下降-无断点', result === null, result?.reason);
}

// 测试 7：notifyCompaction 后 cache read 下降 → 不触发断点
{
  const d7 = new PromptCacheBreakDetector();
  const snap: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d7.recordSnapshot(snap);
  d7.checkCacheBreak('repl_main_thread', 5000, 200);
  d7.notifyCompaction('repl_main_thread'); // 压缩后重置基准
  d7.recordSnapshot(snap);
  const result = d7.checkCacheBreak('repl_main_thread', 200, 4800); // 大幅下降，但应忽略
  assert('压缩后-无断点', result === null, result?.reason);
}

// 测试 8：resetAll 后恢复初始状态
{
  const d8 = new PromptCacheBreakDetector();
  const snap: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d8.recordSnapshot(snap);
  d8.checkCacheBreak('repl_main_thread', 5000, 200);
  d8.resetAll();
  d8.recordSnapshot(snap);
  const result = d8.checkCacheBreak('repl_main_thread', 500, 4800);
  // resetAll 后首次调用，无基准对比，不触发断点
  assert('resetAll-首次无断点', result === null, result?.reason);
}

// 测试 9：不同 source 互相独立
{
  const d9 = new PromptCacheBreakDetector();
  const snap: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d9.recordSnapshot(snap);
  d9.checkCacheBreak('repl_main_thread', 5000, 200);

  const snap2: PromptSnapshot = { ...snap, source: 'agent:custom' };
  d9.recordSnapshot(snap2);
  // agent:custom 首次调用，无基准，不应触发断点
  const result = d9.checkCacheBreak('agent:custom', 200, 5000);
  assert('不同source-互独立', result === null, result?.reason);
}

// 测试 10：CacheBreakResult 包含正确字段
{
  const d10 = new PromptCacheBreakDetector();
  const snap1: PromptSnapshot = {
    model: 'claude-sonnet-4-5',
    systemPrompt: '你是一个 AI 助手。',
    toolNames: ['bash'],
    source: 'repl_main_thread',
  };
  d10.recordSnapshot(snap1);
  d10.checkCacheBreak('repl_main_thread', 6000, 300);

  const snap2: PromptSnapshot = {
    model: 'claude-opus-4-5',
    systemPrompt: '更改后的系统提示词内容，用于确保触发断点检测。',
    toolNames: ['bash', 'write'],
    source: 'repl_main_thread',
  };
  d10.recordSnapshot(snap2);
  const result = d10.checkCacheBreak('repl_main_thread', 200, 6100);
  assert('结果包含reason', typeof result?.reason === 'string', String(result?.reason));
  assert('结果包含prevTokens', typeof result?.prevCacheReadTokens === 'number', String(result?.prevCacheReadTokens));
  assert('结果包含curTokens', typeof result?.curCacheReadTokens === 'number', String(result?.curCacheReadTokens));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
