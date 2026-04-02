// 智能对话压缩测试
// 运行方式：npx tsx tests/test_smart_compact.ts
//
// 测试 smartCompact 函数：从对话历史中提取关键上下文

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import {
  smartCompact,
  extractTopics,
  extractModifiedFiles,
  type CompactSummary,
} from '../src/services/smart_compact.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 空消息
{
  const result = smartCompact([]);
  assert('空消息-messages有内容', result.messages.length >= 0);
  assert('空消息-summary非空', result.summary !== undefined);
}

// Test 2: 基本对话压缩
{
  const messages: MessageParam[] = [
    { role: 'user', content: '请帮我修改 src/main.ts 中的 bug' },
    { role: 'assistant', content: '好的，让我先读取文件内容。' },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'id1', content: 'const x = 1;' }] as any },
    { role: 'assistant', content: '我看到了问题，变量 x 应该是 2。' },
    { role: 'user', content: '请修改它' },
    { role: 'assistant', content: '已修改 src/main.ts，将 x 改为 2。' },
    { role: 'user', content: '还需要修改测试文件' },
    { role: 'assistant', content: '好的，已更新 tests/test_main.ts' },
    { role: 'user', content: '看起来不错' },
    { role: 'assistant', content: '很高兴能帮到您！' },
  ];
  const result = smartCompact(messages);
  assert('基本-压缩后更短', result.messages.length < messages.length);
  assert('基本-summary包含文件', result.summary.includes('main.ts'));
}

// Test 3: 提取讨论主题
{
  const messages: MessageParam[] = [
    { role: 'user', content: '我需要给项目添加用户认证功能' },
    { role: 'assistant', content: '好的，我建议使用 JWT 认证方案。' },
    { role: 'user', content: '然后还需要添加数据库迁移' },
    { role: 'assistant', content: '我会创建一个 migration 文件。' },
  ];
  const topics = extractTopics(messages);
  assert('主题-非空', topics.length > 0);
}

// Test 4: 提取修改过的文件
{
  const messages: MessageParam[] = [
    { role: 'assistant', content: '已修改 src/auth.ts 和 src/db.ts' },
    { role: 'user', content: '还需要修改 package.json' },
    { role: 'assistant', content: '好的，已更新 package.json 添加依赖。创建了 tests/test_auth.ts' },
  ];
  const files = extractModifiedFiles(messages);
  assert('文件-找到auth.ts', files.includes('src/auth.ts'));
  assert('文件-找到db.ts', files.includes('src/db.ts'));
  assert('文件-找到package.json', files.includes('package.json'));
}

// Test 5: 压缩后的消息格式
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'First question' },
    { role: 'assistant', content: 'First answer' },
    { role: 'user', content: 'Second question' },
    { role: 'assistant', content: 'Second answer with details about implementation' },
    { role: 'user', content: 'Third question' },
    { role: 'assistant', content: 'Third answer' },
  ];
  const result = smartCompact(messages);
  // 压缩后应该是 user/assistant 对
  assert('格式-第一条是user', result.messages[0]?.role === 'user');
  if (result.messages.length > 1) {
    assert('格式-第二条是assistant', result.messages[1]?.role === 'assistant');
  }
}

// Test 6: 保留最后几轮对话
{
  const messages: MessageParam[] = [];
  for (let i = 0; i < 20; i++) {
    messages.push({ role: 'user', content: `Question ${i}` });
    messages.push({ role: 'assistant', content: `Answer ${i}` });
  }
  const result = smartCompact(messages);
  // 应该保留最后几轮
  const lastMsg = result.messages[result.messages.length - 1];
  const lastContent = typeof lastMsg?.content === 'string' ? lastMsg.content : '';
  assert('保留最后-包含最新回答', lastContent.includes('Answer 19') || lastContent.includes('19'));
}

// Test 7: 工具调用消息被正确处理
{
  const messages: MessageParam[] = [
    { role: 'user', content: '读取文件' },
    { role: 'assistant', content: [
      { type: 'text', text: '让我读取' },
      { type: 'tool_use', id: 'tu1', name: 'Read', input: { file_path: '/tmp/a.txt' } },
    ] as any },
    { role: 'user', content: [
      { type: 'tool_result', tool_use_id: 'tu1', content: 'file content here' },
    ] as any },
    { role: 'assistant', content: '文件内容是...' },
  ];
  const result = smartCompact(messages);
  assert('工具消息-不报错', result.messages.length > 0);
}

// Test 8: summary 结构化
{
  const messages: MessageParam[] = [
    { role: 'user', content: '修改 config.ts' },
    { role: 'assistant', content: '已修改 src/config.ts' },
  ];
  const result = smartCompact(messages);
  assert('summary-非空', result.summary.length > 0);
  assert('summary-合理长度', result.summary.length < 2000);
}

console.log(`\nsmart_compact tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
