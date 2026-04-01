/**
 * 测试：/summarize 命令 - 对话摘要
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface MessageParam {
  role: 'user' | 'assistant';
  content: string | Array<{ type: string; text?: string }>;
}

/** 从 MessageParam 提取文本 */
function extractText(msg: MessageParam): string {
  if (typeof msg.content === 'string') return msg.content;
  return msg.content
    .filter(b => b.type === 'text' && b.text)
    .map(b => b.text!)
    .join('\n');
}

/** 构建摘要 prompt */
function buildSummaryPrompt(messages: MessageParam[], lastN?: number): string {
  let msgs = messages;
  if (lastN && lastN > 0) {
    msgs = messages.slice(-lastN * 2); // 每轮 user+assistant = 2条
  }

  const lines: string[] = [];
  for (const msg of msgs) {
    const text = extractText(msg);
    if (!text.trim()) continue;
    const role = msg.role === 'user' ? '用户' : '助手';
    const preview = text.length > 200 ? text.slice(0, 200) + '...' : text;
    lines.push(`[${role}] ${preview}`);
  }

  return `请用中文简明总结以下对话的要点（不超过5句话）：\n\n${lines.join('\n\n')}`;
}

// --- 测试 1：提取文本 - 字符串 ---
{
  const msg: MessageParam = { role: 'user', content: 'hello world' };
  test('字符串内容', extractText(msg) === 'hello world');
}

// --- 测试 2：提取文本 - 数组 ---
{
  const msg: MessageParam = {
    role: 'assistant',
    content: [
      { type: 'text', text: 'part1' },
      { type: 'tool_use' },
      { type: 'text', text: 'part2' },
    ],
  };
  test('数组内容', extractText(msg) === 'part1\npart2');
}

// --- 测试 3：构建摘要 prompt ---
{
  const msgs: MessageParam[] = [
    { role: 'user', content: '写一个函数' },
    { role: 'assistant', content: '好的，这是函数代码...' },
    { role: 'user', content: '修改一下' },
    { role: 'assistant', content: '已修改' },
  ];
  const prompt = buildSummaryPrompt(msgs);
  test('包含对话', prompt.includes('写一个函数'));
  test('包含角色', prompt.includes('[用户]'));
  test('包含助手', prompt.includes('[助手]'));
  test('包含总结指令', prompt.includes('总结'));
}

// --- 测试 4：最近 N 轮 ---
{
  const msgs: MessageParam[] = [
    { role: 'user', content: 'msg1' },
    { role: 'assistant', content: 'reply1' },
    { role: 'user', content: 'msg2' },
    { role: 'assistant', content: 'reply2' },
    { role: 'user', content: 'msg3' },
    { role: 'assistant', content: 'reply3' },
  ];
  const prompt = buildSummaryPrompt(msgs, 1);
  test('最近1轮不含msg1', !prompt.includes('msg1'));
  test('最近1轮含msg3', prompt.includes('msg3'));
}

// --- 测试 5：长文本截断 ---
{
  const longText = 'a'.repeat(300);
  const msgs: MessageParam[] = [
    { role: 'user', content: longText },
  ];
  const prompt = buildSummaryPrompt(msgs);
  test('长文本截断', prompt.includes('...'));
  test('截断后不含全文', !prompt.includes('a'.repeat(300)));
}

// --- 测试 6：空对话 ---
{
  const prompt = buildSummaryPrompt([]);
  test('空对话有指令', prompt.includes('总结'));
}

console.log(`\n=== /summarize 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
