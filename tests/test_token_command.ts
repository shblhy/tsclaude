/**
 * 测试：/token 命令 - token 用量分析
 */
import * as assert from 'node:assert';

interface Message {
  role: 'user' | 'assistant';
  content: string | Array<{ type: string; text?: string }>;
}

/** 估算消息的 token 数（约 4 字符 = 1 token） */
function estimateTokens(content: string | Array<{ type: string; text?: string }>): number {
  let chars = 0;
  if (typeof content === 'string') {
    chars = content.length;
  } else if (Array.isArray(content)) {
    for (const block of content) {
      if (block.text) chars += block.text.length;
      else chars += JSON.stringify(block).length;
    }
  }
  return Math.ceil(chars / 4);
}

/** 分析消息的 token 分布 */
function analyzeTokens(messages: Message[]): {
  total: number;
  byRole: { user: number; assistant: number };
  perMessage: Array<{ role: string; tokens: number; preview: string }>;
} {
  let total = 0;
  const byRole = { user: 0, assistant: 0 };
  const perMessage: Array<{ role: string; tokens: number; preview: string }> = [];

  for (const msg of messages) {
    const tokens = estimateTokens(msg.content);
    total += tokens;
    byRole[msg.role] += tokens;

    const text = typeof msg.content === 'string' ? msg.content :
      msg.content.filter(b => b.text).map(b => b.text).join(' ');
    const preview = text.length > 40 ? text.slice(0, 37) + '...' : text;
    perMessage.push({ role: msg.role, tokens, preview });
  }

  return { total, byRole, perMessage };
}

// --- 测试 1：简单字符串估算 ---
function testSimpleEstimate() {
  assert.strictEqual(estimateTokens('abcd'), 1);
  assert.strictEqual(estimateTokens('abcdefgh'), 2);
  assert.strictEqual(estimateTokens(''), 0);
  console.log('  ✓ 简单字符串估算');
}

// --- 测试 2：数组内容估算 ---
function testArrayEstimate() {
  const tokens = estimateTokens([
    { type: 'text', text: 'hello world' },
    { type: 'text', text: 'foo bar' },
  ]);
  assert.ok(tokens > 0);
  console.log('  ✓ 数组内容估算');
}

// --- 测试 3：分析多条消息 ---
function testAnalyze() {
  const result = analyzeTokens([
    { role: 'user', content: 'x'.repeat(400) },
    { role: 'assistant', content: 'y'.repeat(800) },
    { role: 'user', content: 'z'.repeat(200) },
  ]);
  assert.strictEqual(result.total, 350); // (400+800+200)/4
  assert.strictEqual(result.byRole.user, 150);
  assert.strictEqual(result.byRole.assistant, 200);
  assert.strictEqual(result.perMessage.length, 3);
  console.log('  ✓ 多条消息分析');
}

// --- 测试 4：预览截断 ---
function testPreviewTruncate() {
  const result = analyzeTokens([
    { role: 'user', content: 'a'.repeat(100) },
  ]);
  assert.ok(result.perMessage[0].preview.endsWith('...'));
  assert.ok(result.perMessage[0].preview.length <= 40);
  console.log('  ✓ 预览截断');
}

// --- 测试 5：空对话 ---
function testEmpty() {
  const result = analyzeTokens([]);
  assert.strictEqual(result.total, 0);
  assert.strictEqual(result.perMessage.length, 0);
  console.log('  ✓ 空对话');
}

// --- 测试 6：按角色统计 ---
function testByRole() {
  const result = analyzeTokens([
    { role: 'user', content: 'x'.repeat(100) },
    { role: 'assistant', content: 'y'.repeat(100) },
  ]);
  assert.strictEqual(result.byRole.user, result.byRole.assistant);
  console.log('  ✓ 按角色统计');
}

console.log('\n=== /token 命令测试 ===');
testSimpleEstimate();
testArrayEstimate();
testAnalyze();
testPreviewTruncate();
testEmpty();
testByRole();
console.log('全部通过 ✓\n');
