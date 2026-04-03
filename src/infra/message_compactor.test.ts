import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { MessageCompactor } from './message_compactor.js';

describe('MessageCompactor', () => {
  it('should not compact when under threshold', () => {
    const compactor = new MessageCompactor({ maxTokens: 1000, threshold: 0.8 });
    const messages = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi' }
    ];

    const result = compactor.compact(messages);
    assert.strictEqual(result.length, 2);
  });

  it('should compact when over threshold', () => {
    const compactor = new MessageCompactor({ maxTokens: 50, threshold: 0.3, keepRecent: 1 });
    const messages = [
      { role: 'user', content: 'x'.repeat(50) },
      { role: 'assistant', content: 'y'.repeat(50) },
      { role: 'user', content: 'Recent message' }
    ];

    const result = compactor.compact(messages);
    assert.ok(result.length <= 2); // 压缩消息 + 最近1条
  });

  it('should preserve system messages', () => {
    const compactor = new MessageCompactor({ maxTokens: 100, threshold: 0.5 });
    const messages = [
      { role: 'system', content: 'You are helpful' },
      { role: 'user', content: 'x'.repeat(100) },
      { role: 'assistant', content: 'y'.repeat(100) }
    ];

    const result = compactor.compact(messages);
    assert.strictEqual(result[0].role, 'system');
  });

  it('should preserve recent messages', () => {
    const compactor = new MessageCompactor({ maxTokens: 100, threshold: 0.5, keepRecent: 2 });
    const messages = [
      { role: 'user', content: 'Old 1' },
      { role: 'assistant', content: 'Old 2' },
      { role: 'user', content: 'Recent 1' },
      { role: 'assistant', content: 'Recent 2' }
    ];

    const result = compactor.compact(messages);
    const lastTwo = result.slice(-2);
    assert.strictEqual(lastTwo[0].content, 'Recent 1');
    assert.strictEqual(lastTwo[1].content, 'Recent 2');
  });

  it('should add summary message when compacting', () => {
    const compactor = new MessageCompactor({ maxTokens: 20, threshold: 0.1, keepRecent: 1 });
    const messages = [
      { role: 'user', content: 'x'.repeat(100) },
      { role: 'assistant', content: 'y'.repeat(100) }
    ];

    const result = compactor.compact(messages);
    const hasSummary = result.some(m =>
      typeof m.content === 'string' && m.content.includes('compacted')
    );
    assert.ok(hasSummary);
  });

  it('should calculate token usage correctly', () => {
    const compactor = new MessageCompactor({ maxTokens: 1000 });
    const messages = [
      { role: 'user', content: 'Hello world' }
    ];

    const tokens = compactor.estimateTokens(messages);
    assert.ok(tokens > 0);
    assert.ok(tokens < 20);
  });
});
