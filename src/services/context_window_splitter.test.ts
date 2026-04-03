/**
 * TDD 测试：ContextWindowSplitter
 *
 * 对应 Claude Code 的上下文窗口管理：
 * 将消息历史按 token 预算分割为"保留"和"可压缩"两部分
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ContextWindowSplitter, type Message, type SplitResult } from './context_window_splitter.js';

describe('ContextWindowSplitter', () => {
  // ── split ────────────────────────────────────────────────────────────────────

  it('returns all messages in retain when total fits budget', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 1000 });
    const messages: Message[] = [
      { role: 'user', content: 'hello', tokens: 5 },
      { role: 'assistant', content: 'hi', tokens: 3 },
    ];
    const result = splitter.split(messages);
    assert.equal(result.retain.length, 2);
    assert.equal(result.compactable.length, 0);
  });

  it('moves oldest messages to compactable when over budget', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 10 });
    const messages: Message[] = [
      { role: 'user', content: 'msg1', tokens: 5 },
      { role: 'user', content: 'msg2', tokens: 5 },
      { role: 'user', content: 'msg3', tokens: 5 },
    ];
    const result = splitter.split(messages);
    assert.ok(result.compactable.length > 0);
    assert.ok(result.retain.length > 0);
  });

  it('retain tokens do not exceed budget', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 10 });
    const messages: Message[] = [
      { role: 'user', content: 'a', tokens: 4 },
      { role: 'user', content: 'b', tokens: 4 },
      { role: 'user', content: 'c', tokens: 4 },
    ];
    const result = splitter.split(messages);
    const retainTokens = result.retain.reduce((s, m) => s + m.tokens, 0);
    assert.ok(retainTokens <= 10);
  });

  it('always retains at least the most recent message', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 1 });
    const messages: Message[] = [
      { role: 'user', content: 'old1', tokens: 100 },
      { role: 'user', content: 'old2', tokens: 100 },
      { role: 'user', content: 'latest', tokens: 100 },
    ];
    const result = splitter.split(messages);
    assert.ok(result.retain.length >= 1);
    assert.equal(result.retain[result.retain.length - 1].content, 'latest');
  });

  // ── minRetainCount ───────────────────────────────────────────────────────────

  it('respects minRetainCount even when over budget', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 5, minRetainCount: 2 });
    const messages: Message[] = [
      { role: 'user', content: 'a', tokens: 10 },
      { role: 'user', content: 'b', tokens: 10 },
      { role: 'user', content: 'c', tokens: 10 },
    ];
    const result = splitter.split(messages);
    assert.ok(result.retain.length >= 2);
  });

  // ── empty input ──────────────────────────────────────────────────────────────

  it('handles empty message array', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 100 });
    const result = splitter.split([]);
    assert.deepEqual(result.retain, []);
    assert.deepEqual(result.compactable, []);
  });

  // ── stats ────────────────────────────────────────────────────────────────────

  it('result includes retainTokens and compactableTokens', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 10 });
    const messages: Message[] = [
      { role: 'user', content: 'a', tokens: 6 },
      { role: 'user', content: 'b', tokens: 6 },
    ];
    const result = splitter.split(messages);
    assert.equal(result.retainTokens + result.compactableTokens, 12);
  });

  it('compressRatio is between 0 and 1', () => {
    const splitter = new ContextWindowSplitter({ budgetTokens: 10 });
    const messages: Message[] = [
      { role: 'user', content: 'a', tokens: 15 },
      { role: 'user', content: 'b', tokens: 15 },
    ];
    const result = splitter.split(messages);
    assert.ok(result.compressRatio >= 0 && result.compressRatio <= 1);
  });
});
