/**
 * TDD: ConversationCheckpoint - 对话检查点管理器
 *
 * 对应 Claude Code 的 /rewind 命令和对话历史快照功能：
 * - 创建带编号的检查点
 * - 恢复到指定检查点（截断后续消息）
 * - 列出所有检查点
 * - 检查点元数据（名称、创建时间、消息数量）
 * - 自动清理超出最大数量的旧检查点
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConversationCheckpoint } from './conversation_checkpoint.js';

describe('ConversationCheckpoint', () => {
  type Message = { role: string; content: string };

  function msgs(...contents: string[]): Message[] {
    return contents.map((content, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content,
    }));
  }

  it('should save a checkpoint', () => {
    const cp = new ConversationCheckpoint();
    cp.save('initial', msgs('hello', 'hi'));
    assert.equal(cp.list().length, 1);
  });

  it('should assign sequential IDs', () => {
    const cp = new ConversationCheckpoint();
    cp.save('first', msgs('a'));
    cp.save('second', msgs('a', 'b'));
    const list = cp.list();
    assert.equal(list[0]!.id, 1);
    assert.equal(list[1]!.id, 2);
  });

  it('should restore messages at checkpoint', () => {
    const cp = new ConversationCheckpoint();
    cp.save('step1', msgs('a', 'b'));
    cp.save('step2', msgs('a', 'b', 'c', 'd'));
    const restored = cp.restore(1);
    assert.equal(restored.length, 2);
    assert.equal(restored[0]!.content, 'a');
  });

  it('should return null for unknown checkpoint', () => {
    const cp = new ConversationCheckpoint();
    assert.equal(cp.restore(99), null);
  });

  it('should store checkpoint name', () => {
    const cp = new ConversationCheckpoint();
    cp.save('my-checkpoint', msgs('a'));
    assert.equal(cp.list()[0]!.name, 'my-checkpoint');
  });

  it('should store message count in metadata', () => {
    const cp = new ConversationCheckpoint();
    cp.save('check', msgs('a', 'b', 'c'));
    assert.equal(cp.list()[0]!.messageCount, 3);
  });

  it('should respect maxCheckpoints limit', () => {
    const cp = new ConversationCheckpoint({ maxCheckpoints: 3 });
    cp.save('a', msgs('1'));
    cp.save('b', msgs('1', '2'));
    cp.save('c', msgs('1', '2', '3'));
    cp.save('d', msgs('1', '2', '3', '4'));
    // Should keep only 3 most recent
    assert.equal(cp.list().length, 3);
  });

  it('should delete a checkpoint', () => {
    const cp = new ConversationCheckpoint();
    cp.save('test', msgs('a'));
    const id = cp.list()[0]!.id;
    cp.delete(id);
    assert.equal(cp.list().length, 0);
  });

  it('should record creation timestamp', () => {
    const before = Date.now();
    const cp = new ConversationCheckpoint();
    cp.save('ts', msgs('a'));
    const after = Date.now();
    const ts = cp.list()[0]!.createdAt;
    assert.ok(ts >= before && ts <= after);
  });

  it('should get latest checkpoint', () => {
    const cp = new ConversationCheckpoint();
    cp.save('first', msgs('a'));
    cp.save('second', msgs('a', 'b'));
    const latest = cp.latest();
    assert.equal(latest?.name, 'second');
  });

  it('should return null latest when empty', () => {
    const cp = new ConversationCheckpoint();
    assert.equal(cp.latest(), null);
  });
});
