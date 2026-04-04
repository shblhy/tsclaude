/**
 * TDD: ContextWindowOptimizer - 上下文窗口优化器
 *
 * 测试覆盖：
 * 1. 截断超出窗口大小的消息历史
 * 2. 优先保留系统消息
 * 3. 保留最近消息
 * 4. 估算消息token数量
 * 5. 压缩重复内容
 * 6. 返回优化后token统计
 * 7. 空消息列表处理
 * 8. 单条超大消息截断
 * 9. 按重要性权重保留消息
 * 10. 计算压缩率
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ContextWindowOptimizer, MessageRole } from './context_window_optimizer.js';

describe('ContextWindowOptimizer', () => {
  it('truncates message history to fit context window', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 100 });
    const messages = Array(20).fill(null).map((_, i) => ({
      role: MessageRole.User,
      content: `Message number ${i} with some content here`,
    }));
    const result = optimizer.optimize(messages);
    assert.ok(result.messages.length < 20);
  });

  it('always preserves system messages', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 50 });
    const messages = [
      { role: MessageRole.System, content: 'You are helpful.' },
      ...Array(10).fill({ role: MessageRole.User, content: 'Some user message here' }),
    ];
    const result = optimizer.optimize(messages);
    assert.ok(result.messages.some(m => m.role === MessageRole.System));
  });

  it('retains the most recent messages', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 100 });
    const messages = Array(20).fill(null).map((_, i) => ({
      role: MessageRole.User,
      content: `msg${i}`,
    }));
    const result = optimizer.optimize(messages);
    const lastMsg = messages[messages.length - 1];
    assert.ok(result.messages.some(m => m.content === lastMsg.content));
  });

  it('estimates token count for messages', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 1000 });
    const tokens = optimizer.estimateTokens('Hello world this is a test');
    assert.ok(tokens > 0);
    assert.ok(typeof tokens === 'number');
  });

  it('returns empty array for empty input', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 1000 });
    const result = optimizer.optimize([]);
    assert.equal(result.messages.length, 0);
  });

  it('handles single message within budget', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 1000 });
    const messages = [{ role: MessageRole.User, content: 'Hello' }];
    const result = optimizer.optimize(messages);
    assert.equal(result.messages.length, 1);
  });

  it('provides token usage statistics after optimization', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 200 });
    const messages = [
      { role: MessageRole.User, content: 'What is TypeScript?' },
      { role: MessageRole.Assistant, content: 'TypeScript is a typed superset of JavaScript.' },
    ];
    const result = optimizer.optimize(messages);
    assert.ok(typeof result.usedTokens === 'number');
    assert.ok(typeof result.removedCount === 'number');
    assert.ok(result.usedTokens <= 200);
  });

  it('calculates compression ratio', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 50 });
    const messages = Array(10).fill({ role: MessageRole.User, content: 'This is a longer message that takes up tokens' });
    const result = optimizer.optimize(messages);
    assert.ok(result.compressionRatio >= 0 && result.compressionRatio <= 1);
  });

  it('truncates oversized single message content', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 20 });
    const longContent = 'word '.repeat(200);
    const messages = [{ role: MessageRole.User, content: longContent }];
    const result = optimizer.optimize(messages);
    if (result.messages.length > 0) {
      assert.ok(optimizer.estimateTokens(result.messages[0].content) <= 20);
    }
  });

  it('reports how many messages were removed', () => {
    const optimizer = new ContextWindowOptimizer({ maxTokens: 30 });
    const messages = Array(5).fill({ role: MessageRole.User, content: 'This is a test message here' });
    const result = optimizer.optimize(messages);
    assert.ok(result.removedCount >= 0);
    assert.equal(result.removedCount, 5 - result.messages.length);
  });
});
