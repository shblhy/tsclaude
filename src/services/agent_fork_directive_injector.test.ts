/**
 * TDD 测试：AgentForkDirectiveInjector
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AgentForkDirectiveInjector,
  FORK_DIRECTIVE_TAG,
  type ForkDirectiveOptions,
} from './agent_fork_directive_injector.js';

describe('AgentForkDirectiveInjector', () => {
  const injector = new AgentForkDirectiveInjector();

  // ── inject ──────────────────────────────────────────────────────────────────

  it('inject: prepends fork directive to messages', () => {
    const messages = [{ role: 'user' as const, content: 'do the task' }];
    const result = injector.inject(messages);
    assert.equal(result.length, 2);
    assert.equal(result[0].role, 'user');
    assert.ok(result[0].content.includes(FORK_DIRECTIVE_TAG));
  });

  it('inject: does not modify original array', () => {
    const messages = [{ role: 'user' as const, content: 'hello' }];
    injector.inject(messages);
    assert.equal(messages.length, 1);
  });

  it('inject: skips injection if fork directive already present', () => {
    const messages = [
      { role: 'user' as const, content: `${FORK_DIRECTIVE_TAG} already here` },
      { role: 'user' as const, content: 'do the task' },
    ];
    const result = injector.inject(messages);
    // No extra message prepended
    assert.equal(result.length, 2);
  });

  it('inject: accepts custom directive text', () => {
    const opts: ForkDirectiveOptions = { directiveText: 'Custom fork rule.' };
    const messages = [{ role: 'user' as const, content: 'go' }];
    const result = injector.inject(messages, opts);
    assert.ok(result[0].content.includes('Custom fork rule.'));
  });

  // ── hasDirective ────────────────────────────────────────────────────────────

  it('hasDirective: returns true when directive present', () => {
    const messages = [
      { role: 'user' as const, content: `${FORK_DIRECTIVE_TAG} You are a subagent.` },
    ];
    assert.ok(injector.hasDirective(messages));
  });

  it('hasDirective: returns false when directive absent', () => {
    const messages = [{ role: 'user' as const, content: 'no directive here' }];
    assert.ok(!injector.hasDirective(messages));
  });

  it('hasDirective: empty array returns false', () => {
    assert.ok(!injector.hasDirective([]));
  });

  // ── strip ───────────────────────────────────────────────────────────────────

  it('strip: removes directive message from list', () => {
    const messages = [
      { role: 'user' as const, content: `${FORK_DIRECTIVE_TAG} You are a subagent.` },
      { role: 'user' as const, content: 'actual task' },
    ];
    const result = injector.strip(messages);
    assert.equal(result.length, 1);
    assert.equal(result[0].content, 'actual task');
  });

  it('strip: no-op when no directive present', () => {
    const messages = [{ role: 'user' as const, content: 'clean message' }];
    const result = injector.strip(messages);
    assert.equal(result.length, 1);
  });

  // ── buildDirectiveText ──────────────────────────────────────────────────────

  it('buildDirectiveText: includes agent type in text', () => {
    const text = injector.buildDirectiveText({ agentType: 'Explore' });
    assert.ok(text.includes('Explore'));
  });

  it('buildDirectiveText: default text includes do not spawn', () => {
    const text = injector.buildDirectiveText();
    assert.ok(text.toLowerCase().includes('subagent'));
  });
});
