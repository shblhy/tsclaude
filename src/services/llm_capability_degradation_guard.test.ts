import { describe, it, expect } from 'vitest';
import { LLMCapabilityDegradationGuard, type LLMCapabilities } from './llm_capability_degradation_guard';

describe('LLMCapabilityDegradationGuard', () => {
  const fullCapabilities: LLMCapabilities = {
    toolUse: true,
    extendedThinking: true,
    promptCache: true,
    contextWindow: 200000,
    streaming: true,
  };

  it('reports all capabilities supported for full model', () => {
    const guard = new LLMCapabilityDegradationGuard(fullCapabilities);
    expect(guard.supports('toolUse')).toBe(true);
    expect(guard.supports('extendedThinking')).toBe(true);
    expect(guard.supports('promptCache')).toBe(true);
  });

  it('reports unsupported capabilities as false', () => {
    const limited: LLMCapabilities = { ...fullCapabilities, extendedThinking: false, promptCache: false };
    const guard = new LLMCapabilityDegradationGuard(limited);
    expect(guard.supports('extendedThinking')).toBe(false);
    expect(guard.supports('promptCache')).toBe(false);
  });

  it('returns degradation list when capabilities are missing', () => {
    const limited: LLMCapabilities = { ...fullCapabilities, extendedThinking: false, promptCache: false };
    const guard = new LLMCapabilityDegradationGuard(limited);
    const degraded = guard.degradedCapabilities();
    expect(degraded).toContain('extendedThinking');
    expect(degraded).toContain('promptCache');
  });

  it('returns empty degradation list for full capabilities', () => {
    const guard = new LLMCapabilityDegradationGuard(fullCapabilities);
    expect(guard.degradedCapabilities()).toHaveLength(0);
  });

  it('recommends fallback strategy for missing toolUse', () => {
    const limited: LLMCapabilities = { ...fullCapabilities, toolUse: false };
    const guard = new LLMCapabilityDegradationGuard(limited);
    const strategy = guard.fallbackStrategy('toolUse');
    expect(strategy).toBe('prompt-based');
  });

  it('recommends skip strategy for missing extendedThinking', () => {
    const limited: LLMCapabilities = { ...fullCapabilities, extendedThinking: false };
    const guard = new LLMCapabilityDegradationGuard(limited);
    expect(guard.fallbackStrategy('extendedThinking')).toBe('skip');
  });

  it('recommends disable strategy for missing promptCache', () => {
    const limited: LLMCapabilities = { ...fullCapabilities, promptCache: false };
    const guard = new LLMCapabilityDegradationGuard(limited);
    expect(guard.fallbackStrategy('promptCache')).toBe('disable-cache-detection');
  });

  it('adjusts autoCompact threshold for smaller context windows', () => {
    const small: LLMCapabilities = { ...fullCapabilities, contextWindow: 32000 };
    const guard = new LLMCapabilityDegradationGuard(small);
    const threshold = guard.recommendedCompactThreshold();
    expect(threshold).toBeLessThan(0.85);
  });

  it('uses standard threshold for large context windows', () => {
    const guard = new LLMCapabilityDegradationGuard(fullCapabilities);
    const threshold = guard.recommendedCompactThreshold();
    expect(threshold).toBeGreaterThanOrEqual(0.85);
  });

  it('checks if capability name is valid', () => {
    const guard = new LLMCapabilityDegradationGuard(fullCapabilities);
    expect(guard.supports('toolUse')).toBeDefined();
    expect(() => guard.supports('unknownCap' as keyof LLMCapabilities)).not.toThrow();
  });
});
