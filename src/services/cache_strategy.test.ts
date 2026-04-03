import { describe, it, expect } from 'bun:test';
import { CacheStrategy } from './cache_strategy.js';

describe('CacheStrategy', () => {
  it('should detect cacheable content by size', () => {
    const strategy = new CacheStrategy();
    expect(strategy.isCacheable('x'.repeat(1000))).toBe(true);
    expect(strategy.isCacheable('short')).toBe(false);
  });

  it('should track cache hits', () => {
    const strategy = new CacheStrategy();
    expect(strategy.getHitRate()).toBe(0);
    
    strategy.recordHit();
    strategy.recordMiss();
    expect(strategy.getHitRate()).toBe(0.5);
  });

  it('should suggest cache breakpoint positions', () => {
    const strategy = new CacheStrategy();
    const messages = [
      { role: 'system', content: 'x'.repeat(2000) },
      { role: 'user', content: 'hello' }
    ];
    expect(strategy.suggestBreakpoints(messages)).toEqual([0]);
  });
});
