/**
 * 测试：/copy 命令 - 复制到剪贴板
 */
import * as assert from 'node:assert';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 从消息历史提取最后一条助手文本 */
function getLastAssistant(messages: Array<{ role: string; content: string | unknown }>): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant' && typeof messages[i].content === 'string') {
      return messages[i].content as string;
    }
  }
  return null;
}

/** 从文本中提取代码块 */
function extractCodeBlocks(text: string): string[] {
  const blocks: string[] = [];
  const regex = /```(?:\w+)?\n([\s\S]*?)```/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    blocks.push(match[1].trim());
  }
  return blocks;
}

/** 获取剪贴板命令 */
function getClipboardCmd(): string | null {
  const platform = process.platform;
  if (platform === 'darwin') return 'pbcopy';
  if (platform === 'linux') return 'xclip -selection clipboard';
  if (platform === 'win32') return 'clip';
  return null;
}

// --- 测试 1：提取最后助手消息 ---
{
  const msgs = [
    { role: 'user', content: '你好' },
    { role: 'assistant', content: '你好！有什么可以帮你？' },
    { role: 'user', content: '再见' },
    { role: 'assistant', content: '再见！' },
  ];
  test('最后助手消息', getLastAssistant(msgs) === '再见！');
}

// --- 测试 2：无助手消息 ---
{
  const msgs = [{ role: 'user', content: '你好' }];
  test('无助手消息返回 null', getLastAssistant(msgs) === null);
}

// --- 测试 3：空历史 ---
{
  test('空历史返回 null', getLastAssistant([]) === null);
}

// --- 测试 4：提取代码块 ---
{
  const text = '这是代码：\n```python\nprint("hello")\n```\n\n还有这个：\n```js\nconsole.log("hi")\n```';
  const blocks = extractCodeBlocks(text);
  test('提取 2 个代码块', blocks.length === 2);
  test('第一个代码块内容', blocks[0] === 'print("hello")');
  test('第二个代码块内容', blocks[1] === 'console.log("hi")');
}

// --- 测试 5：无代码块 ---
{
  const blocks = extractCodeBlocks('没有代码块');
  test('无代码块返回空', blocks.length === 0);
}

// --- 测试 6：剪贴板命令 ---
{
  const cmd = getClipboardCmd();
  test('有剪贴板命令', cmd !== null);
  if (process.platform === 'darwin') {
    test('macOS 用 pbcopy', cmd === 'pbcopy');
  }
}

// --- 测试 7：带语言标注的代码块 ---
{
  const text = '```typescript\nconst x = 1;\n```';
  const blocks = extractCodeBlocks(text);
  test('带语言标注', blocks.length === 1 && blocks[0] === 'const x = 1;');
}

console.log(`\n=== /copy 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
