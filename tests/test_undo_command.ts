/**
 * 测试：/undo 命令 - 撤销最后一轮对话
 */
import * as assert from 'node:assert';

// 模拟 messages 数组的 undo 逻辑
type Message = { role: 'user' | 'assistant'; content: string | unknown[] };

/** 撤销最后一轮对话：从末尾向前删除，直到删掉最近的用户消息（content 为 string 的） */
function undoLastTurn(messages: Message[]): { removed: number; preview: string } {
  if (messages.length === 0) {
    return { removed: 0, preview: '' };
  }

  let removed = 0;
  let preview = '';

  // 从末尾向前删除，找到最近的 "真正" 用户消息（content 是 string 的）
  while (messages.length > 0) {
    const msg = messages[messages.length - 1];
    messages.pop();
    removed++;

    // 找到了真正的用户消息（不是 tool_result），这就是本轮的起点
    if (msg.role === 'user' && typeof msg.content === 'string') {
      preview = msg.content.slice(0, 80);
      break;
    }
  }

  return { removed, preview };
}

// --- 测试 1：空对话撤销 ---
function testUndoEmpty() {
  const msgs: Message[] = [];
  const result = undoLastTurn(msgs);
  assert.strictEqual(result.removed, 0);
  assert.strictEqual(msgs.length, 0);
  console.log('  ✓ 空对话撤销无操作');
}

// --- 测试 2：单轮对话撤销 ---
function testUndoSingle() {
  const msgs: Message[] = [
    { role: 'user', content: '你好' },
    { role: 'assistant', content: '你好！有什么可以帮你的？' },
  ];
  const result = undoLastTurn(msgs);
  assert.strictEqual(result.removed, 2);
  assert.strictEqual(msgs.length, 0);
  assert.ok(result.preview.includes('你好'));
  console.log('  ✓ 单轮对话撤销');
}

// --- 测试 3：多轮对话只撤销最后一轮 ---
function testUndoLastOnly() {
  const msgs: Message[] = [
    { role: 'user', content: '第一条' },
    { role: 'assistant', content: '回复第一条' },
    { role: 'user', content: '第二条' },
    { role: 'assistant', content: '回复第二条' },
  ];
  const result = undoLastTurn(msgs);
  assert.strictEqual(result.removed, 2);
  assert.strictEqual(msgs.length, 2);
  assert.strictEqual((msgs[0] as any).content, '第一条');
  assert.ok(result.preview.includes('第二条'));
  console.log('  ✓ 多轮对话只撤销最后一轮');
}

// --- 测试 4：含工具调用的对话撤销 ---
function testUndoWithToolCalls() {
  const msgs: Message[] = [
    { role: 'user', content: '第一条' },
    { role: 'assistant', content: '回复' },
    { role: 'user', content: '请读取文件' },
    { role: 'assistant', content: [{ type: 'text', text: '好的' }, { type: 'tool_use', name: 'Read' }] },
    { role: 'user', content: [{ type: 'tool_result', content: '文件内容' }] },
    { role: 'assistant', content: '文件内容是...' },
  ];
  // 撤销最后一轮：应该删除从最后的 assistant 回复往回到 user "请读取文件"
  // 从末尾删：assistant, user(tool_result), assistant(tool_use), user("请读取文件") = 4 条
  const result = undoLastTurn(msgs);
  assert.strictEqual(msgs.length, 2);
  assert.strictEqual(result.removed, 4);
  console.log('  ✓ 含工具调用的对话撤销（删除 4 条消息）');
}

// --- 测试 5：只有用户消息没有回复 ---
function testUndoUserOnly() {
  const msgs: Message[] = [
    { role: 'user', content: '等待回复中' },
  ];
  const result = undoLastTurn(msgs);
  assert.strictEqual(result.removed, 1);
  assert.strictEqual(msgs.length, 0);
  assert.ok(result.preview.includes('等待回复中'));
  console.log('  ✓ 只有用户消息时也能撤销');
}

// --- 测试 6：连续撤销 ---
function testMultipleUndos() {
  const msgs: Message[] = [
    { role: 'user', content: '第一条' },
    { role: 'assistant', content: '回复1' },
    { role: 'user', content: '第二条' },
    { role: 'assistant', content: '回复2' },
    { role: 'user', content: '第三条' },
    { role: 'assistant', content: '回复3' },
  ];
  undoLastTurn(msgs);
  assert.strictEqual(msgs.length, 4);
  undoLastTurn(msgs);
  assert.strictEqual(msgs.length, 2);
  undoLastTurn(msgs);
  assert.strictEqual(msgs.length, 0);
  console.log('  ✓ 连续撤销');
}

// --- 运行所有测试 ---
console.log('\n=== /undo 命令测试 ===');
testUndoEmpty();
testUndoSingle();
testUndoLastOnly();
testUndoWithToolCalls();
testUndoUserOnly();
testMultipleUndos();
console.log('全部通过 ✓\n');
