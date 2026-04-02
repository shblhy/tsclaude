/**
 * 测试：费用追踪器（Cost Tracker）
 *
 * 对应 Claude Code 的 cost-tracker.ts
 * 追踪会话中的 token 用量和 USD 费用
 *
 * 运行方式：npx tsx tests/test_cost_tracker.ts
 */
import { CostTracker, MODEL_PRICING, formatCostValue, type TokenUsage } from '../src/services/cost_tracker.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 基本创建
// ============================================================
{
  const tracker = new CostTracker();
  test('创建成功', tracker instanceof CostTracker);
  test('初始 total tokens 为 0', tracker.getTotalTokens().inputTokens === 0);
  test('初始 total tokens output 为 0', tracker.getTotalTokens().outputTokens === 0);
  test('初始费用为 0', tracker.getTotalCostUSD() === 0);
}

// ============================================================
// Test 2: 添加用量
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 1000,
    outputTokens: 500,
    cacheReadTokens: 200,
    cacheCreationTokens: 100,
  });
  const total = tracker.getTotalTokens();
  test('input tokens 正确', total.inputTokens === 1000);
  test('output tokens 正确', total.outputTokens === 500);
  test('cache read tokens 正确', total.cacheReadTokens === 200);
  test('cache creation tokens 正确', total.cacheCreationTokens === 100);
}

// ============================================================
// Test 3: 累计多次用量
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 1000,
    outputTokens: 500,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 2000,
    outputTokens: 1000,
    cacheReadTokens: 100,
    cacheCreationTokens: 50,
  });
  const total = tracker.getTotalTokens();
  test('累计 input 正确', total.inputTokens === 3000);
  test('累计 output 正确', total.outputTokens === 1500);
  test('累计 cache read 正确', total.cacheReadTokens === 100);
  test('累计 cache creation 正确', total.cacheCreationTokens === 50);
}

// ============================================================
// Test 4: 费用计算（Sonnet）
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 1000000, // 1M tokens
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  const cost = tracker.getTotalCostUSD();
  const pricing = MODEL_PRICING['claude-sonnet-4-6'] ?? MODEL_PRICING['sonnet'];
  const expected = (1000000 / 1000000) * (pricing?.inputPerMillion ?? 3);
  test('Sonnet 输入费用正确', Math.abs(cost - expected) < 0.001);
}

// ============================================================
// Test 5: 多模型用量
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 1000,
    outputTokens: 500,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  tracker.addUsage('claude-opus-4-6', {
    inputTokens: 500,
    outputTokens: 200,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  const modelUsage = tracker.getModelUsage();
  test('有 2 个模型', Object.keys(modelUsage).length === 2);
  test('sonnet tokens 正确', modelUsage['claude-sonnet-4-6']?.inputTokens === 1000);
  test('opus tokens 正确', modelUsage['claude-opus-4-6']?.inputTokens === 500);
}

// ============================================================
// Test 6: 格式化输出
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 10000,
    outputTokens: 5000,
    cacheReadTokens: 1000,
    cacheCreationTokens: 500,
  });
  const formatted = tracker.formatCost();
  test('格式化包含 $', formatted.includes('$'));
  test('格式化包含 token 信息', formatted.includes('input') || formatted.includes('输入'));
}

// ============================================================
// Test 7: 重置
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 1000,
    outputTokens: 500,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  tracker.reset();
  test('重置后 input 为 0', tracker.getTotalTokens().inputTokens === 0);
  test('重置后费用为 0', tracker.getTotalCostUSD() === 0);
  test('重置后模型用量为空', Object.keys(tracker.getModelUsage()).length === 0);
}

// ============================================================
// Test 8: API 调用计数
// ============================================================
{
  const tracker = new CostTracker();
  test('初始调用数为 0', tracker.getApiCallCount() === 0);
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 100,
    outputTokens: 50,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  test('一次调用后计数为 1', tracker.getApiCallCount() === 1);
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 100,
    outputTokens: 50,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  test('两次调用后计数为 2', tracker.getApiCallCount() === 2);
}

// ============================================================
// Test 9: 未知模型降级
// ============================================================
{
  const tracker = new CostTracker();
  tracker.addUsage('unknown-model-xyz', {
    inputTokens: 1000,
    outputTokens: 500,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  // 应该不报错，使用默认定价
  test('未知模型不报错', true);
  test('未知模型有费用', tracker.getTotalCostUSD() > 0);
}

// ============================================================
// Test 10: cache 折扣计算
// ============================================================
{
  const tracker = new CostTracker();
  // cache read 通常有折扣（10% of input price）
  tracker.addUsage('claude-sonnet-4-6', {
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 1000000,
    cacheCreationTokens: 0,
  });
  const cacheReadCost = tracker.getTotalCostUSD();

  const tracker2 = new CostTracker();
  tracker2.addUsage('claude-sonnet-4-6', {
    inputTokens: 1000000,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
  });
  const inputCost = tracker2.getTotalCostUSD();

  test('cache read 比 input 便宜', cacheReadCost < inputCost);
}

// ============================================================
// Test 11: MODEL_PRICING 有常用模型
// ============================================================
{
  test('有 sonnet 定价', 'sonnet' in MODEL_PRICING);
  test('有 opus 定价', 'opus' in MODEL_PRICING);
  test('有 haiku 定价', 'haiku' in MODEL_PRICING);
  const sonnet = MODEL_PRICING['sonnet'];
  test('sonnet 有 inputPerMillion', typeof sonnet.inputPerMillion === 'number');
  test('sonnet 有 outputPerMillion', typeof sonnet.outputPerMillion === 'number');
}

// ============================================================
// Test 12: formatCostValue 工具函数
// ============================================================
{
  test('小于 0.01 显示 4 位小数', formatCostValue(0.0012).includes('0.0012'));
  test('大于 0.5 显示 2 位小数', formatCostValue(1.234).includes('1.23'));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nCost tracker tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
