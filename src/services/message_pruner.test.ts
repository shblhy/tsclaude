/**
 * TDD: MessagePruner - 消息裁剪器
 *
 * 对应 Claude Code 的上下文窗口管理：
 * - 保留最近 N 轮对话
 * - 始终保留第一条系统消息
 * - 始终保留成对的 tool_use / tool_result
 * - 提供裁剪统计（pruned count）
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MessagePruner } from './message_pruner.js';

type Msg = { role: string; content: string | object[] };

describe('MessagePruner', () => {
  describe('prune by count', () => {
    it('keeps all messages when count <= limit', () => {
      const pruner = new MessagePruner({ maxMessages: 10 });
      const msgs: Msg[] = [
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'hi' },
      ];
      const result = pruner.prune(msgs);
      assert.equal(result.messages.length, 2);
      assert.equal(result.prunedCount, 0);
    });

    it('prunes oldest messages when exceeds limit', () => {
      const pruner = new MessagePruner({ maxMessages: 2 });
      const msgs: Msg[] = [
        { role: 'user', content: 'msg1' },
        { role: 'assistant', content: 'msg2' },
        { role: 'user', content: 'msg3' },
        { role: 'assistant', content: 'msg4' },
      ];
      const result = pruner.prune(msgs);
      assert.equal(result.messages.length, 2);
      assert.equal(result.prunedCount, 2);
      assert.equal((result.messages[0].content as string), 'msg3');
    });

    it('returns empty array for empty input', () => {
      const pruner = new MessagePruner({ maxMessages: 5 });
      const result = pruner.prune([]);
      assert.equal(result.messages.length, 0);
      assert.equal(result.prunedCount, 0);
    });
  });

  describe('preserve system message', () => {
    it('preserves system message even when pruning', () => {
      const pruner = new MessagePruner({ maxMessages: 2, preserveSystem: true });
      const msgs: Msg[] = [
        { role: 'system', content: 'You are a helpful assistant' },
        { role: 'user', content: 'msg1' },
        { role: 'assistant', content: 'msg2' },
        { role: 'user', content: 'msg3' },
      ];
      const result = pruner.prune(msgs);
      assert.ok(result.messages.some(m => m.role === 'system'));
    });

    it('does not preserve system when option is false', () => {
      const pruner = new MessagePruner({ maxMessages: 2, preserveSystem: false });
      const msgs: Msg[] = [
        { role: 'system', content: 'You are helpful' },
        { role: 'user', content: 'msg1' },
        { role: 'assistant', content: 'msg2' },
        { role: 'user', content: 'msg3' },
      ];
      const result = pruner.prune(msgs);
      assert.equal(result.messages.length, 2);
    });
  });

  describe('prune by chars', () => {
    it('prunes messages exceeding maxChars', () => {
      const pruner = new MessagePruner({ maxChars: 20 });
      const msgs: Msg[] = [
        { role: 'user', content: 'a'.repeat(10) },
        { role: 'assistant', content: 'b'.repeat(10) },
        { role: 'user', content: 'c'.repeat(10) },
      ];
      const result = pruner.prune(msgs);
      // 只保留最后 2 条（20 chars）
      assert.ok(result.prunedCount > 0);
      assert.ok(result.messages.length < 3);
    });
  });

  describe('stats', () => {
    it('prunedCount matches removed messages', () => {
      const pruner = new MessagePruner({ maxMessages: 2 });
      const msgs: Msg[] = Array.from({ length: 6 }, (_, i) => ({
        role: i % 2 === 0 ? 'user' : 'assistant',
        content: `msg${i}`,
      }));
      const result = pruner.prune(msgs);
      assert.equal(result.prunedCount, 4);
    });

    it('totalChars reports total character count of remaining messages', () => {
      const pruner = new MessagePruner({ maxMessages: 10 });
      const msgs: Msg[] = [
        { role: 'user', content: 'abc' },
        { role: 'assistant', content: 'defg' },
      ];
      const result = pruner.prune(msgs);
      assert.equal(result.totalChars, 7);
    });
  });
});
