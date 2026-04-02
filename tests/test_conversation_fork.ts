// 对话分支管理测试
// 运行方式：npx tsx tests/test_conversation_fork.ts
//
// 测试 ConversationFork 类：从对话某个点创建分支

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import {
  ConversationFork,
  type ForkInfo,
} from '../src/services/conversation_fork.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 创建分支
{
  const fork = new ConversationFork();
  const messages: MessageParam[] = [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi' },
    { role: 'user', content: 'question' },
    { role: 'assistant', content: 'answer' },
  ];
  const id = fork.create(messages, 'alternative approach');
  assert('创建-返回ID', typeof id === 'string' && id.length > 0);
}

// Test 2: 列出分支
{
  const fork = new ConversationFork();
  const msgs: MessageParam[] = [
    { role: 'user', content: 'q1' },
    { role: 'assistant', content: 'a1' },
  ];
  fork.create(msgs, 'branch 1');
  fork.create(msgs, 'branch 2');
  const list = fork.list();
  assert('列出-2个分支', list.length === 2);
  assert('列出-有label', list[0].label === 'branch 1');
}

// Test 3: 切换到分支
{
  const fork = new ConversationFork();
  const msgs: MessageParam[] = [
    { role: 'user', content: 'original question' },
    { role: 'assistant', content: 'original answer' },
  ];
  const id = fork.create(msgs, 'fork1');
  const restored = fork.switchTo(id);
  assert('切换-成功', restored !== null);
  assert('切换-内容正确', restored!.length === 2);
  assert('切换-第一条', (restored![0].content as string) === 'original question');
}

// Test 4: 切换到不存在的分支
{
  const fork = new ConversationFork();
  const restored = fork.switchTo('nonexistent');
  assert('不存在-返回null', restored === null);
}

// Test 5: 删除分支
{
  const fork = new ConversationFork();
  const msgs: MessageParam[] = [
    { role: 'user', content: 'q' },
    { role: 'assistant', content: 'a' },
  ];
  const id = fork.create(msgs, 'to delete');
  const deleted = fork.remove(id);
  assert('删除-成功', deleted === true);
  assert('删除后-列表为空', fork.list().length === 0);
}

// Test 6: 删除不存在的分支
{
  const fork = new ConversationFork();
  assert('删除不存在-返回false', fork.remove('nope') === false);
}

// Test 7: 分支信息包含消息数和创建时间
{
  const fork = new ConversationFork();
  const msgs: MessageParam[] = [
    { role: 'user', content: 'q1' },
    { role: 'assistant', content: 'a1' },
    { role: 'user', content: 'q2' },
    { role: 'assistant', content: 'a2' },
  ];
  fork.create(msgs, 'test');
  const info = fork.list()[0];
  assert('信息-消息数', info.messageCount === 4);
  assert('信息-有创建时间', typeof info.createdAt === 'string');
}

// Test 8: 分支是深拷贝（修改原消息不影响分支）
{
  const fork = new ConversationFork();
  const msgs: MessageParam[] = [
    { role: 'user', content: 'original' },
  ];
  const id = fork.create(msgs, 'deep copy test');
  // 修改原消息
  msgs[0] = { role: 'user', content: 'modified' };
  const restored = fork.switchTo(id);
  assert('深拷贝-分支不受影响', (restored![0].content as string) === 'original');
}

// Test 9: 空消息创建分支
{
  const fork = new ConversationFork();
  const id = fork.create([], 'empty');
  const restored = fork.switchTo(id);
  assert('空分支-创建成功', id.length > 0);
  assert('空分支-恢复空', restored!.length === 0);
}

console.log(`\nconversation_fork tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
