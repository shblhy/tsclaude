import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ContextOptimizer } from './context_optimizer.js';

describe('ContextOptimizer', () => {
  it('should keep messages within token limit', () => {
    const optimizer = new ContextOptimizer({ maxTokens: 1000 });
    const messages = [
      { role: 'user', content: 'a'.repeat(2000) },
      { role: 'assistant', content: 'b'.repeat(2000) },
      { role: 'user', content: 'c'.repeat(2000) },
    ];

    const optimized = optimizer.optimize(messages);
    const tokens = optimizer.estimateTokens(optimized);

    assert.ok(tokens <= 1000);
  });

  it('should preserve recent messages', () => {
    const optimizer = new ContextOptimizer({ maxTokens: 500 });
    const messages = [
      { role: 'user', content: 'old message' },
      { role: 'assistant', content: 'old response' },
      { role: 'user', content: 'recent message' },
    ];

    const optimized = optimizer.optimize(messages);
    const lastMsg = optimized[optimized.length - 1];

    assert.strictEqual(lastMsg.content, 'recent message');
  });

  it('should preserve system messages', () => {
    const optimizer = new ContextOptimizer({ maxTokens: 100 });
    const messages = [
      { role: 'system', content: 'You are a helpful assistant' },
      { role: 'user', content: 'a'.repeat(1000) },
      { role: 'assistant', content: 'b'.repeat(1000) },
    ];

    const optimized = optimizer.optimize(messages);
    const hasSystem = optimized.some(m => m.role === 'system');

    assert.ok(hasSystem);
  });

  it('should remove oldest messages first', () => {
    const optimizer = new ContextOptimizer({ maxTokens: 10 });
    const messages = [
      { role: 'user', content: 'a'.repeat(100) },
      { role: 'assistant', content: 'b'.repeat(100) },
      { role: 'user', content: 'c'.repeat(100) },
      { role: 'assistant', content: 'fourth' },
    ];

    const optimized = optimizer.optimize(messages);

    assert.ok(optimized.length < messages.length);
    assert.ok(optimized.some(m => m.content === 'fourth'));
  });

  it('should estimate tokens correctly', () => {
    const optimizer = new ContextOptimizer();
    const messages = [
      { role: 'user', content: 'Hello world' },
    ];

    const tokens = optimizer.estimateTokens(messages);
    assert.ok(tokens > 0);
    assert.ok(tokens < 10);
  });

  it('should handle empty messages', () => {
    const optimizer = new ContextOptimizer();
    const optimized = optimizer.optimize([]);
    assert.strictEqual(optimized.length, 0);
  });

  it('should truncate long messages', () => {
    const optimizer = new ContextOptimizer({ maxTokens: 100, truncateMessages: true });
    const messages = [
      { role: 'user', content: 'a'.repeat(10000) },
    ];

    const optimized = optimizer.optimize(messages);
    assert.ok(optimized[0].content.length < messages[0].content.length);
  });
});
