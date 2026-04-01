/**
 * 测试：/search 命令搜索对话历史
 */
import * as assert from 'node:assert';

// 模拟消息数组
type Msg = { role: string; content: string | Array<{ type: string; text?: string }> };

function searchMessages(msgs: Msg[], keyword: string): Array<{ index: number; role: string; preview: string }> {
  const lowerKw = keyword.toLowerCase();
  const results: Array<{ index: number; role: string; preview: string }> = [];
  for (let i = 0; i < msgs.length; i++) {
    const msg = msgs[i];
    let text = '';
    if (typeof msg.content === 'string') {
      text = msg.content;
    } else if (Array.isArray(msg.content)) {
      text = JSON.stringify(msg.content);
    }
    if (text.toLowerCase().includes(lowerKw)) {
      results.push({
        index: i,
        role: msg.role === 'user' ? 'U' : 'A',
        preview: text.slice(0, 100).replace(/\n/g, ' '),
      });
    }
  }
  return results;
}

// --- 测试 1：基本搜索 ---
function testBasicSearch() {
  const msgs: Msg[] = [
    { role: 'user', content: 'hello world' },
    { role: 'assistant', content: 'Hi there!' },
    { role: 'user', content: 'how are you' },
  ];
  const results = searchMessages(msgs, 'hello');
  assert.strictEqual(results.length, 1);
  assert.strictEqual(results[0].index, 0);
  assert.strictEqual(results[0].role, 'U');
  console.log('  ✓ 基本搜索匹配');
}

// --- 测试 2：大小写不敏感 ---
function testCaseInsensitive() {
  const msgs: Msg[] = [
    { role: 'user', content: 'Hello World' },
    { role: 'assistant', content: 'HELLO back' },
  ];
  const results = searchMessages(msgs, 'hello');
  assert.strictEqual(results.length, 2);
  console.log('  ✓ 大小写不敏感搜索');
}

// --- 测试 3：无匹配 ---
function testNoMatch() {
  const msgs: Msg[] = [
    { role: 'user', content: 'hello' },
  ];
  const results = searchMessages(msgs, 'xyz');
  assert.strictEqual(results.length, 0);
  console.log('  ✓ 无匹配返回空');
}

// --- 测试 4：数组 content 搜索 ---
function testArrayContent() {
  const msgs: Msg[] = [
    { role: 'assistant', content: [{ type: 'text', text: 'some code here' }] },
  ];
  const results = searchMessages(msgs, 'code');
  assert.strictEqual(results.length, 1);
  console.log('  ✓ 数组 content 中也能搜索');
}

// --- 测试 5：空对话 ---
function testEmptyHistory() {
  const results = searchMessages([], 'hello');
  assert.strictEqual(results.length, 0);
  console.log('  ✓ 空对话返回空');
}

// --- 测试 6：多行内容预览不换行 ---
function testMultilinePreview() {
  const msgs: Msg[] = [
    { role: 'user', content: 'line1\nline2\nline3 with keyword' },
  ];
  const results = searchMessages(msgs, 'keyword');
  assert.strictEqual(results.length, 1);
  assert.ok(!results[0].preview.includes('\n'));
  console.log('  ✓ 多行内容预览替换换行');
}

// --- 运行所有测试 ---
console.log('\n=== /search 命令测试 ===');
testBasicSearch();
testCaseInsensitive();
testNoMatch();
testArrayContent();
testEmptyHistory();
testMultilinePreview();
console.log('全部通过 ✓\n');
