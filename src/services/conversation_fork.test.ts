/**
 * ConversationFork TDD 测试
 * 对话分支管理：create/list/switchTo/remove
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import { ConversationFork } from './conversation_fork.js';

const msgs: MessageParam[] = [
  { role: 'user', content: 'Hello' },
  { role: 'assistant', content: 'Hi there' },
];

describe('ConversationFork', () => {
  it('create returns a short string id', () => {
    const fork = new ConversationFork();
    const id = fork.create(msgs, 'branch-A');
    assert.equal(typeof id, 'string');
    assert.ok(id.length > 0);
  });

  it('list returns created fork info', () => {
    const fork = new ConversationFork();
    const id = fork.create(msgs, 'my-branch');
    const list = fork.list();
    assert.equal(list.length, 1);
    assert.equal(list[0].id, id);
    assert.equal(list[0].label, 'my-branch');
    assert.equal(list[0].messageCount, 2);
  });

  it('switchTo returns deep-copied messages', () => {
    const fork = new ConversationFork();
    const id = fork.create(msgs, 'copy-test');
    const restored = fork.switchTo(id);
    assert.ok(restored !== null);
    assert.deepEqual(restored, msgs);
    // 深拷贝：修改返回值不影响内部
    restored![0].content = 'CHANGED';
    const again = fork.switchTo(id);
    assert.equal((again as MessageParam[])[0].content, 'Hello');
  });

  it('switchTo returns null for unknown id', () => {
    const fork = new ConversationFork();
    assert.equal(fork.switchTo('nonexistent'), null);
  });

  it('remove deletes the fork', () => {
    const fork = new ConversationFork();
    const id = fork.create(msgs, 'to-delete');
    assert.equal(fork.remove(id), true);
    assert.equal(fork.list().length, 0);
    assert.equal(fork.switchTo(id), null);
  });

  it('remove returns false for unknown id', () => {
    const fork = new ConversationFork();
    assert.equal(fork.remove('unknown'), false);
  });

  it('list shows preview from last message content', () => {
    const fork = new ConversationFork();
    fork.create(msgs, 'preview-test');
    const list = fork.list();
    assert.ok(list[0].preview.length > 0);
  });

  it('multiple forks are independent', () => {
    const fork = new ConversationFork();
    const msgs2: MessageParam[] = [{ role: 'user', content: 'Different' }];
    const id1 = fork.create(msgs, 'fork1');
    const id2 = fork.create(msgs2, 'fork2');
    assert.equal(fork.list().length, 2);
    const r1 = fork.switchTo(id1);
    const r2 = fork.switchTo(id2);
    assert.equal((r1 as MessageParam[]).length, 2);
    assert.equal((r2 as MessageParam[]).length, 1);
  });

  it('list includes createdAt timestamp', () => {
    const fork = new ConversationFork();
    fork.create(msgs, 'ts-test');
    const list = fork.list();
    assert.ok(typeof list[0].createdAt === 'string');
    assert.ok(list[0].createdAt.length > 0);
  });
});
