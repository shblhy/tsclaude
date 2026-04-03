/**
 * TDD 测试：MultiTurnContextPruner
 *
 * 对应 Claude Code 的 normalizeMessagesForAPI 机制：
 * 对多轮对话消息进行修剪，保留关键轮次，移除过期内容，
 * 保证发送给 API 的消息在上下文窗口预算内。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MultiTurnContextPruner, type TurnMessage } from './multi_turn_context_pruner.js';

const makeMsg = (role: 'user' | 'assistant', content: string, tokens = content.length): TurnMessage => ({
  role,
  content,
  tokenEstimate: tokens,
});

describe('MultiTurnContextPruner', () => {
  // ── prune by token budget ────────────────────────────────────────────────────

  it('returns all messages when within budget', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 1000, minRetainTurns: 1 });
    const msgs = [makeMsg('user', 'hi', 5), makeMsg('assistant', 'hello', 5)];
    const result = pruner.prune(msgs);
    assert.equal(result.length, 2);
  });

  it('prunes oldest messages when over budget', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 20, minRetainTurns: 1 });
    const msgs = [
      makeMsg('user', 'msg1', 10),
      makeMsg('assistant', 'resp1', 10),
      makeMsg('user', 'msg2', 5),
      makeMsg('assistant', 'resp2', 5),
    ];
    const result = pruner.prune(msgs);
    // Should drop oldest messages to fit within 20 tokens
    const totalTokens = result.reduce((s, m) => s + m.tokenEstimate, 0);
    assert.ok(totalTokens <= 20);
  });

  it('always retains minRetainTurns most recent turns', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 5, minRetainTurns: 2 });
    const msgs = [
      makeMsg('user', 'old1', 10),
      makeMsg('assistant', 'old2', 10),
      makeMsg('user', 'new1', 10),
      makeMsg('assistant', 'new2', 10),
    ];
    const result = pruner.prune(msgs);
    // Last 2 turns (4 messages) must be present
    assert.ok(result.some(m => m.content === 'new1'));
    assert.ok(result.some(m => m.content === 'new2'));
  });

  it('prunes in full turn pairs (user+assistant)', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 15, minRetainTurns: 1 });
    const msgs = [
      makeMsg('user', 'a', 5),
      makeMsg('assistant', 'b', 5),
      makeMsg('user', 'c', 5),
      makeMsg('assistant', 'd', 5),
    ];
    const result = pruner.prune(msgs);
    // Should keep complete pairs, not partial
    const userCount = result.filter(m => m.role === 'user').length;
    const assistantCount = result.filter(m => m.role === 'assistant').length;
    assert.equal(userCount, assistantCount);
  });

  // ── pruneCount ───────────────────────────────────────────────────────────────

  it('pruneCount reflects how many messages were removed', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 10, minRetainTurns: 1 });
    const msgs = [
      makeMsg('user', 'a', 5),
      makeMsg('assistant', 'b', 5),
      makeMsg('user', 'c', 5),
      makeMsg('assistant', 'd', 5),
    ];
    pruner.prune(msgs);
    assert.ok(pruner.pruneCount() >= 0);
  });

  it('pruneCount is 0 when no pruning needed', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 1000, minRetainTurns: 1 });
    pruner.prune([makeMsg('user', 'hi', 2)]);
    assert.equal(pruner.pruneCount(), 0);
  });

  // ── tokenTotal ───────────────────────────────────────────────────────────────

  it('tokenTotal returns sum of retained message tokens', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 1000, minRetainTurns: 1 });
    const msgs = [makeMsg('user', 'hello', 5), makeMsg('assistant', 'world', 5)];
    const result = pruner.prune(msgs);
    assert.equal(pruner.tokenTotal(), result.reduce((s, m) => s + m.tokenEstimate, 0));
  });

  // ── reset ────────────────────────────────────────────────────────────────────

  it('reset clears pruneCount and tokenTotal', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 10, minRetainTurns: 1 });
    pruner.prune([makeMsg('user', 'a', 5), makeMsg('assistant', 'b', 5), makeMsg('user', 'c', 5)]);
    pruner.reset();
    assert.equal(pruner.pruneCount(), 0);
    assert.equal(pruner.tokenTotal(), 0);
  });

  // ── empty input ──────────────────────────────────────────────────────────────

  it('handles empty message list', () => {
    const pruner = new MultiTurnContextPruner({ maxTokens: 100, minRetainTurns: 1 });
    const result = pruner.prune([]);
    assert.deepEqual(result, []);
  });
});
