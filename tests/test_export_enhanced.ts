/**
 * 测试：/export 导出增强
 */
import * as assert from 'node:assert';

interface ContentBlock {
  type: string;
  text?: string;
  name?: string;
  input?: Record<string, unknown>;
  content?: string | Array<{ text?: string }>;
}

interface Message {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
}

/** 生成导出 Markdown（模拟增强版逻辑） */
function generateExport(
  msgs: Message[],
  model: string,
  inputTokens: number,
  outputTokens: number,
  cwd: string,
): string {
  const cumTotal = inputTokens + outputTokens;
  const lines: string[] = [
    `# tsclaude 对话导出`,
    '',
    `| 项目 | 值 |`,
    `|------|------|`,
    `| 模型 | ${model} |`,
    `| 消息数 | ${msgs.length} |`,
    `| Token 用量 | ${cumTotal.toLocaleString()} (${inputTokens.toLocaleString()} in / ${outputTokens.toLocaleString()} out) |`,
    `| 工作目录 | \`${cwd}\` |`,
    '',
    '---',
    '',
  ];

  let turnNum = 0;
  for (const msg of msgs) {
    if (msg.role === 'user') turnNum++;
    const role = msg.role === 'user' ? `用户 (轮 ${turnNum})` : '助手';
    lines.push(`## ${role}\n`);
    if (typeof msg.content === 'string') {
      lines.push(msg.content);
    } else if (Array.isArray(msg.content)) {
      for (const block of msg.content) {
        if (block.type === 'text') {
          lines.push(block.text ?? '');
        } else if (block.type === 'tool_use') {
          lines.push(`\n<details>\n<summary>🔧 工具调用: ${block.name}</summary>\n`);
          if (block.input) {
            lines.push('```json');
            lines.push(JSON.stringify(block.input, null, 2));
            lines.push('```');
          }
          lines.push('</details>\n');
        } else if (block.type === 'tool_result') {
          const content = typeof block.content === 'string' ? block.content :
            Array.isArray(block.content) ? block.content.map(c => c.text || '').join('\n') : '';
          if (content) {
            lines.push(`\n<details>\n<summary>📋 工具结果</summary>\n`);
            lines.push('```');
            lines.push(content.slice(0, 2000));
            lines.push('```');
            lines.push('</details>\n');
          }
        }
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

// --- 测试 1：包含元数据表格 ---
function testMetadata() {
  const md = generateExport(
    [{ role: 'user', content: 'hello' }],
    'claude-opus-4-6', 1000, 500, '/tmp/project',
  );
  assert.ok(md.includes('# tsclaude 对话导出'));
  assert.ok(md.includes('claude-opus-4-6'));
  assert.ok(md.includes('1,500'));
  assert.ok(md.includes('/tmp/project'));
  console.log('  ✓ 元数据表格');
}

// --- 测试 2：用户轮次编号 ---
function testTurnNumbers() {
  const md = generateExport(
    [
      { role: 'user', content: 'q1' },
      { role: 'assistant', content: 'a1' },
      { role: 'user', content: 'q2' },
      { role: 'assistant', content: 'a2' },
    ],
    'claude-opus-4-6', 0, 0, '/tmp',
  );
  assert.ok(md.includes('用户 (轮 1)'));
  assert.ok(md.includes('用户 (轮 2)'));
  console.log('  ✓ 用户轮次编号');
}

// --- 测试 3：工具调用折叠 ---
function testToolCallDetails() {
  const md = generateExport(
    [{
      role: 'assistant',
      content: [
        { type: 'text', text: 'Let me check.' },
        { type: 'tool_use', name: 'Read', input: { file_path: '/tmp/test.ts' } },
      ],
    }],
    'claude-opus-4-6', 0, 0, '/tmp',
  );
  assert.ok(md.includes('<details>'));
  assert.ok(md.includes('工具调用: Read'));
  assert.ok(md.includes('file_path'));
  assert.ok(md.includes('</details>'));
  console.log('  ✓ 工具调用折叠');
}

// --- 测试 4：工具结果折叠 ---
function testToolResult() {
  const md = generateExport(
    [{
      role: 'user',
      content: [
        { type: 'tool_result', content: 'file content here' },
      ],
    }],
    'claude-opus-4-6', 0, 0, '/tmp',
  );
  assert.ok(md.includes('工具结果'));
  assert.ok(md.includes('file content here'));
  console.log('  ✓ 工具结果折叠');
}

// --- 测试 5：简单文本消息 ---
function testSimpleText() {
  const md = generateExport(
    [
      { role: 'user', content: 'What is 2+2?' },
      { role: 'assistant', content: 'The answer is 4.' },
    ],
    'claude-opus-4-6', 100, 50, '/tmp',
  );
  assert.ok(md.includes('What is 2+2?'));
  assert.ok(md.includes('The answer is 4.'));
  console.log('  ✓ 简单文本消息');
}

// --- 测试 6：空对话 ---
function testEmpty() {
  const md = generateExport([], 'claude-opus-4-6', 0, 0, '/tmp');
  assert.ok(md.includes('消息数 | 0'));
  console.log('  ✓ 空对话');
}

console.log('\n=== /export 导出增强测试 ===');
testMetadata();
testTurnNumbers();
testToolCallDetails();
testToolResult();
testSimpleText();
testEmpty();
console.log('全部通过 ✓\n');
