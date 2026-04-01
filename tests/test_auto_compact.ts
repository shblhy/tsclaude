// 自动 compact 上下文窗口管理测试
// 运行方式：npx tsx tests/test_auto_compact.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 estimateTokens 逻辑
function estimateTokens(messages: Array<{ content: string | unknown[] }>): number {
  let chars = 0;
  for (const msg of messages) {
    if (typeof msg.content === 'string') {
      chars += msg.content.length;
    } else if (Array.isArray(msg.content)) {
      chars += JSON.stringify(msg.content).length;
    }
  }
  return Math.ceil(chars / 4);
}

// 模拟 maybeAutoCompact 逻辑
function shouldAutoCompact(messages: Array<{ content: string | unknown[] }>, threshold: number): boolean {
  const estimated = estimateTokens(messages);
  return estimated > threshold && messages.length > 4;
}

// Test 1: 短对话不触发
{
  const msgs = [
    { content: 'hello' },
    { content: 'hi there' },
  ];
  assert('短对话-不触发', !shouldAutoCompact(msgs, 150_000));
}

// Test 2: 空对话不触发
{
  assert('空对话-不触发', !shouldAutoCompact([], 150_000));
}

// Test 3: 超长对话触发
{
  const msgs: Array<{ content: string }> = [];
  for (let i = 0; i < 10; i++) {
    msgs.push({ content: 'x'.repeat(80_000) }); // 每条 80k 字符 ≈ 20k tokens
  }
  assert('超长-触发', shouldAutoCompact(msgs, 150_000));
}

// Test 4: estimateTokens 计算正确
{
  const msgs = [{ content: 'abcd' }]; // 4 字符 = 1 token
  assert('4字符=1token', estimateTokens(msgs) === 1);
}

// Test 5: estimateTokens 数组内容
{
  const msgs = [{ content: [{ type: 'text', text: 'hello' }] }];
  const est = estimateTokens(msgs);
  assert('数组内容-有值', est > 0);
}

// Test 6: 消息数少于4不触发（即使超阈值）
{
  const msgs = [
    { content: 'x'.repeat(800_000) },
    { content: 'y'.repeat(800_000) },
    { content: 'z'.repeat(800_000) },
  ];
  assert('消息少-不触发', !shouldAutoCompact(msgs, 150_000));
}

// Test 7: 刚好超过阈值
{
  const msgs: Array<{ content: string }> = [];
  for (let i = 0; i < 5; i++) {
    msgs.push({ content: 'a'.repeat(120_001) }); // 5 * 120001 / 4 ≈ 150k tokens
  }
  assert('刚超阈值-触发', shouldAutoCompact(msgs, 150_000));
}

// Test 8: 不同阈值
{
  const msgs = [
    { content: 'a'.repeat(4000) }, // 1000 tokens
    { content: 'b'.repeat(4000) },
    { content: 'c'.repeat(4000) },
    { content: 'd'.repeat(4000) },
    { content: 'e'.repeat(4000) },
  ];
  assert('低阈值-触发', shouldAutoCompact(msgs, 1000));
  assert('高阈值-不触发', !shouldAutoCompact(msgs, 10000));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
