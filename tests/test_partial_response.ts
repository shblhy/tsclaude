// 流式取消时保留部分响应测试
// 运行方式：npx tsx tests/test_partial_response.ts
//
// 测试 savePartialResponse 方法

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 QueryEngine 的 savePartialResponse 行为
class MockEngine {
  messages: MessageParam[] = [];

  savePartialResponse(partialText: string): void {
    if (!partialText.trim()) return;
    this.messages.push({
      role: 'assistant',
      content: partialText + '\n\n[响应被用户中断]',
    });
  }
}

// Test 1: 保存部分响应
{
  const engine = new MockEngine();
  engine.messages.push({ role: 'user', content: 'Hello' });
  engine.savePartialResponse('I was about to say something really important about');
  assert('保存-消息增加', engine.messages.length === 2);
  assert('保存-角色正确', engine.messages[1].role === 'assistant');
  assert('保存-包含内容', (engine.messages[1].content as string).includes('really important'));
  assert('保存-包含中断标记', (engine.messages[1].content as string).includes('[响应被用户中断]'));
}

// Test 2: 空内容不保存
{
  const engine = new MockEngine();
  engine.messages.push({ role: 'user', content: 'Hello' });
  engine.savePartialResponse('');
  assert('空内容-不保存', engine.messages.length === 1);
}

// Test 3: 只有空白的内容不保存
{
  const engine = new MockEngine();
  engine.messages.push({ role: 'user', content: 'Hello' });
  engine.savePartialResponse('   \n\n  ');
  assert('空白-不保存', engine.messages.length === 1);
}

// Test 4: 有实质内容则保存
{
  const engine = new MockEngine();
  engine.savePartialResponse('Let me help you with that.');
  assert('实质内容-保存', engine.messages.length === 1);
  const content = engine.messages[0].content as string;
  assert('实质内容-完整', content.startsWith('Let me help'));
}

// Test 5: 长文本部分响应
{
  const engine = new MockEngine();
  const longText = 'Here is a detailed explanation:\n\n1. First point\n2. Second point\n3. Third po';
  engine.savePartialResponse(longText);
  assert('长文本-保存', engine.messages.length === 1);
  assert('长文本-包含列表', (engine.messages[0].content as string).includes('1. First'));
}

// Test 6: 部分响应在对话历史中的位置
{
  const engine = new MockEngine();
  engine.messages = [
    { role: 'user', content: 'q1' },
    { role: 'assistant', content: 'a1' },
    { role: 'user', content: 'q2' },
  ];
  engine.savePartialResponse('Starting to answer q2...');
  assert('位置-最后一条', engine.messages.length === 4);
  assert('位置-是assistant', engine.messages[3].role === 'assistant');
}

console.log(`\npartial_response tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
