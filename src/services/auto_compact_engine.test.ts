/**
 * TDD: AutoCompactEngine - 自动上下文压缩引擎
 *
 * 对应 Claude Code 的 compact.ts（~450行）的核心逻辑
 * 当上下文使用率超过阈值时，触发语义压缩（生成摘要替换历史消息）
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AutoCompactEngine, type CompactMessage } from './auto_compact_engine.js';

const makeMsg = (role: 'user' | 'assistant', content: string): CompactMessage => ({
  role,
  content,
});

describe('AutoCompactEngine', () => {
  it('消息数量未超阈值时 shouldCompact 返回 false', () => {
    const engine = new AutoCompactEngine({ thresholdMessages: 10 });
    const messages = Array.from({ length: 5 }, (_, i) => makeMsg('user', `msg ${i}`));
    assert.strictEqual(engine.shouldCompact(messages, 0.5), false);
  });

  it('上下文使用率超过 0.9 时 shouldCompact 返回 true', () => {
    const engine = new AutoCompactEngine({ thresholdMessages: 10 });
    const messages = Array.from({ length: 20 }, (_, i) => makeMsg('user', `msg ${i}`));
    assert.strictEqual(engine.shouldCompact(messages, 0.95), true);
  });

  it('消息数量超过阈值时 shouldCompact 返回 true', () => {
    const engine = new AutoCompactEngine({ thresholdMessages: 5 });
    const messages = Array.from({ length: 10 }, (_, i) => makeMsg('user', `msg ${i}`));
    assert.strictEqual(engine.shouldCompact(messages, 0.3), true);
  });

  it('compact 用摘要消息替换历史，保留最近 N 条', () => {
    const engine = new AutoCompactEngine({ keepRecentMessages: 3 });
    const messages = Array.from({ length: 10 }, (_, i) => makeMsg('user', `msg ${i}`));
    const result = engine.compact(messages, '这是历史摘要');
    // 应该有 1 条摘要 + 3 条最近消息
    assert.strictEqual(result.length, 4);
    assert.ok(result[0].content.includes('这是历史摘要'));
  });

  it('compact 后最近消息内容完整保留', () => {
    const engine = new AutoCompactEngine({ keepRecentMessages: 2 });
    const messages = [
      makeMsg('user', 'old msg 1'),
      makeMsg('user', 'old msg 2'),
      makeMsg('user', 'recent 1'),
      makeMsg('assistant', 'recent 2'),
    ];
    const result = engine.compact(messages, 'summary');
    const contents = result.map(m => m.content);
    assert.ok(contents.includes('recent 1'));
    assert.ok(contents.includes('recent 2'));
    assert.ok(!contents.includes('old msg 1'));
    assert.ok(!contents.includes('old msg 2'));
  });

  it('compact 摘要消息 role 为 user', () => {
    const engine = new AutoCompactEngine({ keepRecentMessages: 2 });
    const messages = Array.from({ length: 6 }, (_, i) => makeMsg('user', `msg ${i}`));
    const result = engine.compact(messages, 'summary text');
    assert.strictEqual(result[0].role, 'user');
  });

  it('消息数量少于 keepRecentMessages 时 compact 不压缩', () => {
    const engine = new AutoCompactEngine({ keepRecentMessages: 10 });
    const messages = [makeMsg('user', 'a'), makeMsg('assistant', 'b')];
    const result = engine.compact(messages, 'summary');
    assert.strictEqual(result.length, 2);
  });

  it('getCompactionStats 返回压缩统计', () => {
    const engine = new AutoCompactEngine({ keepRecentMessages: 2 });
    const messages = Array.from({ length: 8 }, (_, i) => makeMsg('user', `msg ${i}`));
    const stats = engine.getCompactionStats(messages, 2);
    assert.strictEqual(stats.totalMessages, 8);
    assert.strictEqual(stats.keptMessages, 2);
    assert.strictEqual(stats.compactedMessages, 6);
  });

  it('buildSummaryPrefix 生成标准摘要前缀', () => {
    const engine = new AutoCompactEngine({});
    const prefix = engine.buildSummaryPrefix(15, 3);
    assert.ok(prefix.includes('15'));
    assert.ok(prefix.includes('3'));
  });
});
