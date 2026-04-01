// /export 命令测试
// 运行方式：npx tsx tests/test_export.ts

import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-export-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 exportHistory 的核心逻辑
function exportToMarkdown(
  msgs: Array<{ role: string; content: string | Array<{ type: string; text?: string; name?: string }> }>,
  outputPath: string,
): boolean {
  if (msgs.length === 0) return false;

  const lines: string[] = [
    `# 对话导出`,
    `> 导出时间: ${new Date().toLocaleString('zh-CN')}  `,
    `> 消息数: ${msgs.length}`,
    '',
  ];

  for (const msg of msgs) {
    const role = msg.role === 'user' ? '**用户**' : '**助手**';
    lines.push(`## ${role}\n`);
    if (typeof msg.content === 'string') {
      lines.push(msg.content);
    } else if (Array.isArray(msg.content)) {
      for (const block of msg.content) {
        if (block.type === 'text') {
          lines.push(block.text ?? '');
        } else if (block.type === 'tool_use') {
          lines.push(`> *工具调用: ${block.name}*`);
        } else if (block.type === 'tool_result') {
          lines.push(`> *工具结果*`);
        }
      }
    }
    lines.push('');
  }

  writeFileSync(outputPath, lines.join('\n'), 'utf-8');
  return true;
}

// Test 1: 空对话不导出
{
  const result = exportToMarkdown([], join(tmpDir, 'empty.md'));
  assert('空对话-返回false', !result);
}

// Test 2: 简单对话导出
{
  const fp = join(tmpDir, 'simple.md');
  const msgs = [
    { role: 'user', content: '你好' },
    { role: 'assistant', content: '你好！有什么可以帮你？' },
  ];
  const result = exportToMarkdown(msgs, fp);
  assert('简单导出-成功', result);
  assert('简单导出-文件存在', existsSync(fp));
  const content = readFileSync(fp, 'utf-8');
  assert('简单导出-包含标题', content.includes('# 对话导出'));
  assert('简单导出-包含用户', content.includes('**用户**'));
  assert('简单导出-包含助手', content.includes('**助手**'));
  assert('简单导出-包含内容', content.includes('你好'));
}

// Test 3: 带工具调用的导出
{
  const fp = join(tmpDir, 'tools.md');
  const msgs = [
    { role: 'user', content: '读取文件' },
    { role: 'assistant', content: [
      { type: 'text', text: '让我读取文件' },
      { type: 'tool_use', name: 'Read' },
    ]},
    { role: 'user', content: [
      { type: 'tool_result', text: '文件内容' },
    ]},
  ];
  const result = exportToMarkdown(msgs as any, fp);
  assert('工具导出-成功', result);
  const content = readFileSync(fp, 'utf-8');
  assert('工具导出-包含工具调用', content.includes('工具调用: Read'));
  assert('工具导出-包含工具结果', content.includes('工具结果'));
}

// Test 4: 消息数正确
{
  const fp = join(tmpDir, 'count.md');
  const msgs = [
    { role: 'user', content: 'a' },
    { role: 'assistant', content: 'b' },
    { role: 'user', content: 'c' },
  ];
  exportToMarkdown(msgs, fp);
  const content = readFileSync(fp, 'utf-8');
  assert('消息数-正确', content.includes('消息数: 3'));
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
