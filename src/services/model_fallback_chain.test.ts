/**
 * TDD 测试：ModelFallbackChain
 *
 * 对应 Claude Code 的多模型降级策略：
 * 当主模型不可用或超出限制时，自动降级到备用模型
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ModelFallbackChain, FallbackReason } from './model_fallback_chain.js';

describe('ModelFallbackChain', () => {
  // ── basic fallback ───────────────────────────────────────────────────────────

  it('returns primary model when chain has single entry', () => {
    const chain = new ModelFallbackChain(['claude-opus-4-5']);
    assert.equal(chain.current(), 'claude-opus-4-5');
  });

  it('fallback advances to next model', () => {
    const chain = new ModelFallbackChain(['claude-opus-4-5', 'claude-sonnet-4-5']);
    chain.fallback(FallbackReason.RateLimit);
    assert.equal(chain.current(), 'claude-sonnet-4-5');
  });

  it('fallback from last model returns null', () => {
    const chain = new ModelFallbackChain(['claude-haiku-3-5']);
    const next = chain.fallback(FallbackReason.RateLimit);
    assert.equal(next, null);
  });

  it('fallback returns the new model', () => {
    const chain = new ModelFallbackChain(['model-a', 'model-b', 'model-c']);
    const next = chain.fallback(FallbackReason.ContextExceeded);
    assert.equal(next, 'model-b');
  });

  // ── isExhausted ──────────────────────────────────────────────────────────────

  it('isExhausted is false when fallbacks remain', () => {
    const chain = new ModelFallbackChain(['a', 'b']);
    assert.equal(chain.isExhausted(), false);
  });

  it('isExhausted is true after all fallbacks consumed', () => {
    const chain = new ModelFallbackChain(['a', 'b']);
    chain.fallback(FallbackReason.RateLimit);
    chain.fallback(FallbackReason.RateLimit);
    assert.equal(chain.isExhausted(), true);
  });

  // ── history ──────────────────────────────────────────────────────────────────

  it('history records each fallback event', () => {
    const chain = new ModelFallbackChain(['a', 'b', 'c']);
    chain.fallback(FallbackReason.RateLimit);
    chain.fallback(FallbackReason.ContextExceeded);
    const hist = chain.history();
    assert.equal(hist.length, 2);
    assert.equal(hist[0].reason, FallbackReason.RateLimit);
    assert.equal(hist[0].from, 'a');
    assert.equal(hist[0].to, 'b');
    assert.equal(hist[1].reason, FallbackReason.ContextExceeded);
    assert.equal(hist[1].from, 'b');
    assert.equal(hist[1].to, 'c');
  });

  it('history is empty before any fallback', () => {
    const chain = new ModelFallbackChain(['a', 'b']);
    assert.deepEqual(chain.history(), []);
  });

  // ── reset ────────────────────────────────────────────────────────────────────

  it('reset returns to primary model', () => {
    const chain = new ModelFallbackChain(['primary', 'backup']);
    chain.fallback(FallbackReason.RateLimit);
    chain.reset();
    assert.equal(chain.current(), 'primary');
  });

  it('reset clears history', () => {
    const chain = new ModelFallbackChain(['a', 'b']);
    chain.fallback(FallbackReason.RateLimit);
    chain.reset();
    assert.deepEqual(chain.history(), []);
  });

  // ── remainingCount ───────────────────────────────────────────────────────────

  it('remainingCount decreases with each fallback', () => {
    const chain = new ModelFallbackChain(['a', 'b', 'c']);
    assert.equal(chain.remainingCount(), 2);
    chain.fallback(FallbackReason.RateLimit);
    assert.equal(chain.remainingCount(), 1);
  });

  it('remainingCount is 0 when exhausted', () => {
    const chain = new ModelFallbackChain(['a']);
    chain.fallback(FallbackReason.RateLimit);
    assert.equal(chain.remainingCount(), 0);
  });
});
