/**
 * 测试：多模型定价计算
 */
import * as assert from 'node:assert';

/** 模型定价表（每百万 token） */
interface ModelPricing {
  input: number;
  output: number;
  cacheRead?: number;
}

const PRICING: Record<string, ModelPricing> = {
  'opus':    { input: 15, output: 75, cacheRead: 1.5 },
  'sonnet':  { input: 3, output: 15, cacheRead: 0.3 },
  'haiku':   { input: 0.80, output: 4, cacheRead: 0.08 },
};

/** 根据模型名推断定价档位 */
function getModelTier(model: string): string {
  const lower = model.toLowerCase();
  if (lower.includes('opus'))   return 'opus';
  if (lower.includes('haiku'))  return 'haiku';
  return 'sonnet'; // 默认 sonnet
}

/** 计算费用 */
function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens: number = 0,
): { inputCost: number; outputCost: number; cacheSavings: number; total: number } {
  const tier = getModelTier(model);
  const pricing = PRICING[tier];
  const inputCost = (inputTokens / 1_000_000) * pricing.input;
  const outputCost = (outputTokens / 1_000_000) * pricing.output;
  // 缓存读取的费用折扣：正常 input 费用 - 缓存费用 = 节省金额
  const cacheReadCost = pricing.cacheRead ? (cacheReadTokens / 1_000_000) * pricing.cacheRead : 0;
  const normalCacheInputCost = (cacheReadTokens / 1_000_000) * pricing.input;
  const cacheSavings = normalCacheInputCost - cacheReadCost;
  const total = inputCost + outputCost + cacheReadCost;
  return { inputCost, outputCost, cacheSavings, total };
}

// --- 测试 1：Sonnet 定价 ---
function testSonnetPricing() {
  const result = calculateCost('claude-sonnet-4-6', 1_000_000, 1_000_000);
  assert.strictEqual(result.inputCost, 3);
  assert.strictEqual(result.outputCost, 15);
  assert.strictEqual(result.total, 18);
  console.log('  ✓ Sonnet 定价正确');
}

// --- 测试 2：Opus 定价 ---
function testOpusPricing() {
  const result = calculateCost('claude-opus-4-6', 1_000_000, 1_000_000);
  assert.strictEqual(result.inputCost, 15);
  assert.strictEqual(result.outputCost, 75);
  assert.strictEqual(result.total, 90);
  console.log('  ✓ Opus 定价正确');
}

// --- 测试 3：Haiku 定价 ---
function testHaikuPricing() {
  const result = calculateCost('claude-haiku-4-5', 1_000_000, 1_000_000);
  assert.strictEqual(result.inputCost, 0.80);
  assert.strictEqual(result.outputCost, 4);
  assert.strictEqual(result.total, 4.80);
  console.log('  ✓ Haiku 定价正确');
}

// --- 测试 4：模型档位推断 ---
function testModelTier() {
  assert.strictEqual(getModelTier('claude-opus-4-6'), 'opus');
  assert.strictEqual(getModelTier('claude-sonnet-4-6'), 'sonnet');
  assert.strictEqual(getModelTier('claude-haiku-4-5'), 'haiku');
  assert.strictEqual(getModelTier('unknown-model'), 'sonnet'); // 默认
  console.log('  ✓ 模型档位推断正确');
}

// --- 测试 5：缓存折扣计算 ---
function testCacheSavings() {
  const result = calculateCost('claude-sonnet-4-6', 500_000, 500_000, 500_000);
  // input: 500K * $3/M = $1.5
  // output: 500K * $15/M = $7.5
  // cache read: 500K * $0.3/M = $0.15
  // cache savings: 500K * ($3 - $0.3)/M = $1.35
  assert.ok(Math.abs(result.inputCost - 1.5) < 0.001);
  assert.ok(Math.abs(result.outputCost - 7.5) < 0.001);
  assert.ok(Math.abs(result.cacheSavings - 1.35) < 0.001);
  assert.ok(Math.abs(result.total - (1.5 + 7.5 + 0.15)) < 0.001);
  console.log('  ✓ 缓存折扣计算正确');
}

// --- 测试 6：零 token 计算 ---
function testZeroTokens() {
  const result = calculateCost('claude-sonnet-4-6', 0, 0);
  assert.strictEqual(result.total, 0);
  assert.strictEqual(result.cacheSavings, 0);
  console.log('  ✓ 零 token 计算正确');
}

// --- 测试 7：小量 token 精度 ---
function testSmallTokens() {
  const result = calculateCost('claude-sonnet-4-6', 1000, 500);
  // input: 1000 * $3/M = $0.003
  // output: 500 * $15/M = $0.0075
  assert.ok(Math.abs(result.inputCost - 0.003) < 0.0001);
  assert.ok(Math.abs(result.outputCost - 0.0075) < 0.0001);
  console.log('  ✓ 小量 token 精度正确');
}

// --- 运行所有测试 ---
console.log('\n=== 多模型定价计算测试 ===');
testSonnetPricing();
testOpusPricing();
testHaikuPricing();
testModelTier();
testCacheSavings();
testZeroTokens();
testSmallTokens();
console.log('全部通过 ✓\n');
