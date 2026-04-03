/**
 * TDD: ContextWindowEstimator 上下文估算测试
 */
import { describe, it, expect } from 'vitest';
import {
  estimateTokenCount,
  getModelContextLimit,
  ContextWindowEstimator,
} from './context_estimator.js';

describe('estimateTokenCount', () => {
  it('returns 0 for empty string', () => {
    expect(estimateTokenCount('')).toBe(0);
  });

  it('estimates ASCII text at ~4 chars/token', () => {
    // "hello world" = 11 chars → ceil(11/4) = 3
    const count = estimateTokenCount('hello world');
    expect(count).toBe(3);
  });

  it('estimates CJK text at ~2 chars/token', () => {
    // "你好世界" = 4 CJK chars → ceil(4/2) = 2
    const count = estimateTokenCount('你好世界');
    expect(count).toBe(2);
  });

  it('estimates mixed text', () => {
    // "hello 你好" = 6 ASCII + 2 CJK → ceil(6/4 + 2/2) = ceil(1.5 + 1) = 3
    const count = estimateTokenCount('hello 你好');
    expect(count).toBe(3);
  });

  it('scales linearly', () => {
    const a = estimateTokenCount('hello');
    const b = estimateTokenCount('hello hello');
    expect(b).toBeGreaterThan(a);
  });
});

describe('getModelContextLimit', () => {
  it('returns 200000 for sonnet', () => {
    expect(getModelContextLimit('claude-sonnet-4-6')).toBe(200000);
  });

  it('returns 200000 for opus', () => {
    expect(getModelContextLimit('claude-opus-4-6')).toBe(200000);
  });

  it('returns default for unknown model', () => {
    expect(getModelContextLimit('unknown-model')).toBe(200000);
  });

  it('is case-insensitive', () => {
    expect(getModelContextLimit('SONNET')).toBe(200000);
  });
});

describe('ContextWindowEstimator', () => {
  it('estimates empty message list', () => {
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6');
    const usage = estimator.estimate([]);
    expect(usage.estimatedTokens).toBe(0);
    expect(usage.messageCount).toBe(0);
    expect(usage.shouldCompact).toBe(false);
  });

  it('counts messages', () => {
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6');
    const messages = [
      { role: 'user' as const, content: 'Hello there' },
      { role: 'assistant' as const, content: 'Hi! How can I help?' },
    ];
    const usage = estimator.estimate(messages);
    expect(usage.messageCount).toBe(2);
    expect(usage.estimatedTokens).toBeGreaterThan(0);
  });

  it('usagePercent is between 0 and 100 for small conversation', () => {
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6');
    const messages = [
      { role: 'user' as const, content: 'Short message' },
    ];
    const usage = estimator.estimate(messages);
    expect(usage.usagePercent).toBeGreaterThanOrEqual(0);
    expect(usage.usagePercent).toBeLessThanOrEqual(100);
  });

  it('shouldCompact is false for small context', () => {
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6');
    const usage = estimator.estimate([{ role: 'user' as const, content: 'hi' }]);
    expect(usage.shouldCompact).toBe(false);
  });

  it('shouldCompact triggers at threshold', () => {
    // Use tiny context limit to force compact
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6', {
      contextLimit: 10,
      compactThreshold: 0.5,
    });
    const messages = [
      { role: 'user' as const, content: 'This is a longer message that should exceed the limit' },
    ];
    const usage = estimator.estimate(messages);
    expect(usage.shouldCompact).toBe(true);
  });

  it('accounts for systemPromptTokens', () => {
    const withoutSystem = new ContextWindowEstimator('claude-sonnet-4-6');
    const withSystem = new ContextWindowEstimator('claude-sonnet-4-6', {
      systemPromptTokens: 1000,
    });
    const messages = [{ role: 'user' as const, content: 'hi' }];
    const usageWithout = withoutSystem.estimate(messages);
    const usageWith = withSystem.estimate(messages);
    expect(usageWith.estimatedTokens).toBe(usageWithout.estimatedTokens + 1000);
  });

  it('formatUsage returns non-empty string', () => {
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6');
    const messages = [{ role: 'user' as const, content: 'Hello' }];
    const formatted = estimator.formatUsage(messages);
    expect(typeof formatted).toBe('string');
    expect(formatted.length).toBeGreaterThan(0);
    expect(formatted).toContain('%');
  });

  it('remainingTokens is non-negative', () => {
    const estimator = new ContextWindowEstimator('claude-sonnet-4-6');
    const usage = estimator.estimate([]);
    expect(usage.remainingTokens).toBeGreaterThanOrEqual(0);
  });
});
