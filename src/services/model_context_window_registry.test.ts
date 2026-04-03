import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ModelContextWindowRegistry } from './model_context_window_registry.js';

describe('ModelContextWindowRegistry', () => {
  describe('getContextWindow', () => {
    it('returns context window for claude-3-sonnet', () => {
      const r = new ModelContextWindowRegistry();
      assert.ok(r.getContextWindow('claude-3-sonnet') > 0);
    });

    it('returns context window for claude-3-haiku', () => {
      const r = new ModelContextWindowRegistry();
      assert.ok(r.getContextWindow('claude-3-haiku') > 0);
    });

    it('returns context window for claude-3-opus', () => {
      const r = new ModelContextWindowRegistry();
      assert.ok(r.getContextWindow('claude-3-opus') > 0);
    });

    it('returns default for unknown model', () => {
      const r = new ModelContextWindowRegistry();
      const def = r.getContextWindow('unknown-model');
      assert.ok(def > 0);
    });
  });

  describe('getMaxOutputTokens', () => {
    it('returns max output for known model', () => {
      const r = new ModelContextWindowRegistry();
      assert.ok(r.getMaxOutputTokens('claude-3-sonnet') > 0);
    });

    it('returns default for unknown model', () => {
      const r = new ModelContextWindowRegistry();
      assert.ok(r.getMaxOutputTokens('unknown') > 0);
    });
  });

  describe('register', () => {
    it('registers custom model', () => {
      const r = new ModelContextWindowRegistry();
      r.register('custom-model', { contextWindow: 32000, maxOutputTokens: 4096 });
      assert.equal(r.getContextWindow('custom-model'), 32000);
    });
  });

  describe('supports200k', () => {
    it('returns true for models with 200k context', () => {
      const r = new ModelContextWindowRegistry();
      r.register('big-model', { contextWindow: 200000, maxOutputTokens: 4096 });
      assert.ok(r.supports200k('big-model'));
    });

    it('returns false for smaller context', () => {
      const r = new ModelContextWindowRegistry();
      r.register('small-model', { contextWindow: 8192, maxOutputTokens: 2048 });
      assert.ok(!r.supports200k('small-model'));
    });
  });

  describe('getAllModels', () => {
    it('returns non-empty list', () => {
      const r = new ModelContextWindowRegistry();
      assert.ok(r.getAllModels().length > 0);
    });

    it('includes registered custom model', () => {
      const r = new ModelContextWindowRegistry();
      r.register('my-custom', { contextWindow: 1000, maxOutputTokens: 100 });
      assert.ok(r.getAllModels().includes('my-custom'));
    });
  });
});
