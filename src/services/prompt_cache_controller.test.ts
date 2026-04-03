import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PromptCacheController } from './prompt_cache_controller';

describe('PromptCacheController', () => {
  it('should inject cache_control on system prompt parts', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 4 });
    const parts = [
      { type: 'text', text: 'You are Claude.' },
      { type: 'text', text: 'Tool definitions here.' },
      { type: 'text', text: 'Project context here.' },
    ];
    const annotated = ctrl.annotateSystemParts(parts as any[]);
    const withCache = annotated.filter((p: any) => p.cache_control?.type === 'ephemeral');
    assert.ok(withCache.length > 0);
  });

  it('should not exceed maxBreakpoints', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 2 });
    const parts = Array.from({ length: 6 }, (_, i) => ({ type: 'text', text: `Part ${i}` }));
    const annotated = ctrl.annotateSystemParts(parts);
    const withCache = annotated.filter((p: any) => p.cache_control?.type === 'ephemeral');
    assert.ok(withCache.length <= 2);
  });

  it('should not annotate when disabled', () => {
    const ctrl = new PromptCacheController({ enabled: false, maxBreakpoints: 4 });
    const parts = [{ type: 'text', text: 'System text' }];
    const annotated = ctrl.annotateSystemParts(parts);
    const withCache = annotated.filter((p: any) => p.cache_control);
    assert.equal(withCache.length, 0);
  });

  it('should detect cache hit from usage', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 4 });
    const hit = ctrl.detectCacheHit({ cache_read_input_tokens: 1000, input_tokens: 100 });
    assert.equal(hit, true);
  });

  it('should detect cache miss', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 4 });
    const hit = ctrl.detectCacheHit({ cache_read_input_tokens: 0, input_tokens: 1000 });
    assert.equal(hit, false);
  });

  it('should compute savings from cache hit', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 4 });
    const savings = ctrl.computeSavings({ cache_read_input_tokens: 2000, input_tokens: 500 });
    // cache read is cheaper (0.1x), so savings = full_price - cached_price
    assert.ok(savings > 0);
  });

  it('should track hit/miss counts', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 4 });
    ctrl.recordUsage({ cache_read_input_tokens: 1000, input_tokens: 100 });
    ctrl.recordUsage({ cache_read_input_tokens: 0, input_tokens: 500 });
    const stats = ctrl.stats();
    assert.equal(stats.hits, 1);
    assert.equal(stats.misses, 1);
  });

  it('should place breakpoints at largest parts when annotating', () => {
    const ctrl = new PromptCacheController({ enabled: true, maxBreakpoints: 1 });
    const parts = [
      { type: 'text', text: 'Short.' },
      { type: 'text', text: 'A'.repeat(1000) },
    ];
    const annotated = ctrl.annotateSystemParts(parts);
    // Largest part (index 1) should get the breakpoint
    assert.equal((annotated[1] as any).cache_control?.type, 'ephemeral');
    assert.equal((annotated[0] as any).cache_control, undefined);
  });
});
