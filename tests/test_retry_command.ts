/**
 * 测试：/retry 命令 - 重新发送最后一条消息
 *
 * /retry 的核心逻辑：undoLastTurn() 获取 preview 作为重发内容
 * 这里测试 undoLastTurn 返回的 preview 是否能正确用于重发
 */
import * as assert from 'node:assert';

type Message = { role: 'user' | 'assistant'; content: string | unknown[] };

/** 撤销最后一轮并返回完整用户消息（用于 /retry） */
function undoForRetry(messages: Message[]): string | null {
  if (messages.length === 0) return null;

  let userContent: string | null = null;

  while (messages.length > 0) {
    const msg = messages[messages.length - 1];
    messages.pop();
    if (msg.role === 'user' && typeof msg.content === 'string') {
      userContent = msg.content;
      break;
    }
  }

  return userContent;
}

// --- 测试 1：空对话重试 ---
function testRetryEmpty() {
  const msgs: Message[] = [];
  const result = undoForRetry(msgs);
  assert.strictEqual(result, null);
  console.log('  ✓ 空对话重试返回 null');
}

// --- 测试 2：正常重试 ---
function testRetryNormal() {
  const msgs: Message[] = [
    { role: 'user', content: '请帮我写一个函数' },
    { role: 'assistant', content: '好的，这是一个函数...' },
  ];
  const result = undoForRetry(msgs);
  assert.strictEqual(result, '请帮我写一个函数');
  assert.strictEqual(msgs.length, 0);
  console.log('  ✓ 正常重试获取正确的用户消息');
}

// --- 测试 3：多轮对话只重试最后一轮 ---
function testRetryLastOnly() {
  const msgs: Message[] = [
    { role: 'user', content: '第一条' },
    { role: 'assistant', content: '回复1' },
    { role: 'user', content: '第二条消息' },
    { role: 'assistant', content: '回复2' },
  ];
  const result = undoForRetry(msgs);
  assert.strictEqual(result, '第二条消息');
  assert.strictEqual(msgs.length, 2);
  console.log('  ✓ 多轮对话只重试最后一轮');
}

// --- 测试 4：含工具调用时重试 ---
function testRetryWithToolCalls() {
  const msgs: Message[] = [
    { role: 'user', content: '请读取 file.ts' },
    { role: 'assistant', content: [{ type: 'tool_use', name: 'Read' }] },
    { role: 'user', content: [{ type: 'tool_result', content: '内容' }] },
    { role: 'assistant', content: '文件内容是...' },
  ];
  const result = undoForRetry(msgs);
  assert.strictEqual(result, '请读取 file.ts');
  assert.strictEqual(msgs.length, 0);
  console.log('  ✓ 含工具调用时重试获取正确的用户消息');
}

// --- 测试 5：重试保留之前的对话 ---
function testRetryPreservesPrior() {
  const msgs: Message[] = [
    { role: 'user', content: '你好' },
    { role: 'assistant', content: '你好！' },
    { role: 'user', content: '帮我调试代码' },
    { role: 'assistant', content: '好的...' },
  ];
  const retryMsg = undoForRetry(msgs);
  assert.strictEqual(retryMsg, '帮我调试代码');
  assert.strictEqual(msgs.length, 2);
  // 验证之前的对话完好
  assert.strictEqual(msgs[0].content, '你好');
  assert.strictEqual(msgs[1].content, '你好！');
  console.log('  ✓ 重试保留之前的对话上下文');
}

// --- 运行所有测试 ---
console.log('\n=== /retry 命令测试 ===');
testRetryEmpty();
testRetryNormal();
testRetryLastOnly();
testRetryWithToolCalls();
testRetryPreservesPrior();
console.log('全部通过 ✓\n');
