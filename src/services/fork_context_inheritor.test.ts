/**
 * TDD 测试：ForkContextInheritor
 *
 * 对应 Claude Code 的 forkContextMessages 机制：
 * 子 Agent 可继承父进程的完整对话上下文，
 * 并注入 fork_directive 防止递归 fork，
 * 支持深度限制和上下文裁剪。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ForkContextInheritor, type ConversationMessage } from './fork_context_inheritor.js';

const makeMsg = (role: 'user' | 'assistant', content: string): ConversationMessage => ({
  role,
  content,
});

describe('ForkContextInheritor', () => {
  // ── inherit ───────────────────────────────────────────────────────────────────

  it('inherits all parent messages', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    const parent = [makeMsg('user', 'hello'), makeMsg('assistant', 'world')];
    const result = inheritor.inherit(parent, 'child-agent-1');
    // All parent messages should be present
    assert.ok(result.some(m => m.content === 'hello'));
    assert.ok(result.some(m => m.content === 'world'));
  });

  it('injects fork_directive marker into inherited context', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    const parent = [makeMsg('user', 'task'), makeMsg('assistant', 'ok')];
    const result = inheritor.inherit(parent, 'child-1');
    const hasDirective = result.some(m =>
      m.content.includes('fork_directive') || m.content.includes('subagent')
    );
    assert.ok(hasDirective);
  });

  it('returns empty when parent context is empty', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    const result = inheritor.inherit([], 'child-1');
    assert.equal(result.length, 0);
  });

  // ── depth tracking ────────────────────────────────────────────────────────────

  it('currentDepth starts at 0', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    assert.equal(inheritor.currentDepth(), 0);
  });

  it('canFork returns true when below maxDepth', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    assert.equal(inheritor.canFork(), true);
  });

  it('incrementDepth increases currentDepth', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    inheritor.incrementDepth();
    assert.equal(inheritor.currentDepth(), 1);
  });

  it('canFork returns false when at maxDepth', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 2 });
    inheritor.incrementDepth();
    inheritor.incrementDepth();
    assert.equal(inheritor.canFork(), false);
  });

  // ── context truncation ────────────────────────────────────────────────────────

  it('truncates context to maxMessages when specified', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3, maxInheritedMessages: 4 });
    const parent = [
      makeMsg('user', 'msg1'),
      makeMsg('assistant', 'resp1'),
      makeMsg('user', 'msg2'),
      makeMsg('assistant', 'resp2'),
      makeMsg('user', 'msg3'),
      makeMsg('assistant', 'resp3'),
    ];
    const result = inheritor.inherit(parent, 'child-1');
    // At most maxInheritedMessages from parent (plus directive)
    const parentMessages = result.filter(m => ['msg1','resp1','msg2','resp2','msg3','resp3'].includes(m.content));
    assert.ok(parentMessages.length <= 4);
  });

  it('retains most recent messages when truncating', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3, maxInheritedMessages: 2 });
    const parent = [
      makeMsg('user', 'old'),
      makeMsg('assistant', 'older-resp'),
      makeMsg('user', 'recent'),
      makeMsg('assistant', 'recent-resp'),
    ];
    const result = inheritor.inherit(parent, 'child-1');
    assert.ok(result.some(m => m.content === 'recent'));
    assert.ok(result.some(m => m.content === 'recent-resp'));
  });

  // ── reset ─────────────────────────────────────────────────────────────────────

  it('reset clears depth counter', () => {
    const inheritor = new ForkContextInheritor({ maxDepth: 3 });
    inheritor.incrementDepth();
    inheritor.incrementDepth();
    inheritor.reset();
    assert.equal(inheritor.currentDepth(), 0);
  });
});
