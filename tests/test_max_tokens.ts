/**
 * 测试：max_tokens 自适应
 */
import * as assert from 'node:assert';

/** 根据模型名获取推荐的 max_tokens */
function getMaxTokens(model: string): number {
  const lower = model.toLowerCase();
  if (lower.includes('opus'))  return 32768;
  if (lower.includes('haiku')) return 8192;
  return 16384; // sonnet 或未知模型
}

// --- 测试 1：Opus ---
function testOpus() {
  assert.strictEqual(getMaxTokens('claude-opus-4-6'), 32768);
  console.log('  ✓ Opus max_tokens = 32768');
}

// --- 测试 2：Sonnet ---
function testSonnet() {
  assert.strictEqual(getMaxTokens('claude-sonnet-4-6'), 16384);
  console.log('  ✓ Sonnet max_tokens = 16384');
}

// --- 测试 3：Haiku ---
function testHaiku() {
  assert.strictEqual(getMaxTokens('claude-haiku-4-5'), 8192);
  console.log('  ✓ Haiku max_tokens = 8192');
}

// --- 测试 4：未知模型默认 Sonnet ---
function testUnknown() {
  assert.strictEqual(getMaxTokens('some-unknown-model'), 16384);
  console.log('  ✓ 未知模型默认 16384');
}

// --- 测试 5：大小写不敏感 ---
function testCaseInsensitive() {
  assert.strictEqual(getMaxTokens('Claude-OPUS-4'), 32768);
  assert.strictEqual(getMaxTokens('CLAUDE-HAIKU-4'), 8192);
  console.log('  ✓ 大小写不敏感');
}

// --- 运行所有测试 ---
console.log('\n=== max_tokens 自适应测试 ===');
testOpus();
testSonnet();
testHaiku();
testUnknown();
testCaseInsensitive();
console.log('全部通过 ✓\n');
