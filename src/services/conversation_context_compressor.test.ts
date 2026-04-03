/**
 * ConversationContextCompressor 单元测试
 * TDD: 先写测试
 *
 * 对话上下文压缩器：当消息列表超过 token 限制时，压缩历史消息
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationContextCompressor, type Message } from './conversation_context_compressor.js';

describe('ConversationContextCompressor', () => {
  const compressor = new ConversationContextCompressor();

  const makeMessages = (count: number): Message[] =>
    Array.from({ length: count }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: `message content number ${i + 1}`,
    }));

  describe('estimateTokens', () => {
    it('estimates tokens for empty message list', () => {
      assert.equal(compressor.estimateTokens([]), 0);
    });

    it('estimates tokens proportional to content length', () => {
      const msgs: Message[] = [{ role: 'user', content: 'hello world' }];
      const tokens = compressor.estimateTokens(msgs);
      assert.ok(tokens > 0);
    });

    it('estimates more tokens for more messages', () => {
      const few = makeMessages(2);
      const many = makeMessages(10);
      assert.ok(compressor.estimateTokens(many) > compressor.estimateTokens(few));
    });
  });

  describe('compress - under limit', () => {
    it('returns messages unchanged when under token limit', () => {
      const msgs = makeMessages(3);
      const result = compressor.compress(msgs, { maxTokens: 10000 });
      assert.deepEqual(result.messages, msgs);
      assert.equal(result.compressed, false);
    });
  });

  describe('compress - over limit', () => {
    it('compresses messages when over token limit', () => {
      const msgs = makeMessages(20);
      const result = compressor.compress(msgs, { maxTokens: 50 });
      assert.equal(result.compressed, true);
      assert.ok(result.messages.length < msgs.length);
    });

    it('always keeps the last N messages intact', () => {
      const msgs = makeMessages(20);
      const result = compressor.compress(msgs, { maxTokens: 50, keepLastN: 4 });
      const lastKept = result.messages.slice(-4);
      const origLast4 = msgs.slice(-4);
      assert.deepEqual(lastKept, origLast4);
    });

    it('inserts summary message when compressing', () => {
      const msgs = makeMessages(20);
      const result = compressor.compress(msgs, { maxTokens: 50, keepLastN: 2 });
      if (result.compressed) {
        const hasSystem = result.messages.some((m) => m.role === 'system');
        assert.ok(hasSystem, 'should include a system summary message');
      }
    });

    it('result token estimate is within limit', () => {
      const msgs = makeMessages(30);
      const maxTokens = 100;
      const result = compressor.compress(msgs, { maxTokens, keepLastN: 4 });
      const estimated = compressor.estimateTokens(result.messages);
      assert.ok(estimated <= maxTokens, `estimated ${estimated} should be <= ${maxTokens}`);
    });
  });

  describe('compress - edge cases', () => {
    it('handles empty message list', () => {
      const result = compressor.compress([], { maxTokens: 100 });
      assert.deepEqual(result.messages, []);
      assert.equal(result.compressed, false);
    });

    it('handles single message', () => {
      const msgs: Message[] = [{ role: 'user', content: 'hi' }];
      const result = compressor.compress(msgs, { maxTokens: 5 });
      assert.equal(result.messages.length, 1);
    });
  });
});
