import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GrowthbookFeatureFlagEvaluator } from './growthbook_feature_flag_evaluator.js';

describe('GrowthbookFeatureFlagEvaluator', () => {
  describe('isEnabled', () => {
    it('returns false for unknown feature', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      assert.equal(e.isEnabled('unknown-feature'), false);
    });

    it('returns true for registered enabled feature', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('my-feature', true);
      assert.equal(e.isEnabled('my-feature'), true);
    });

    it('returns false for registered disabled feature', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('my-feature', false);
      assert.equal(e.isEnabled('my-feature'), false);
    });
  });

  describe('getVariant', () => {
    it('returns null for unknown feature', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      assert.equal(e.getVariant('unknown'), null);
    });

    it('returns registered variant', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.registerVariant('experiment-1', 'control');
      assert.equal(e.getVariant('experiment-1'), 'control');
    });

    it('returns treatment variant', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.registerVariant('experiment-1', 'treatment');
      assert.equal(e.getVariant('experiment-1'), 'treatment');
    });
  });

  describe('evaluate', () => {
    it('returns default value when disabled', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('feature', false);
      assert.equal(e.evaluate('feature', 'default'), 'default');
    });

    it('returns feature value when enabled', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('feature', true, 'feature-value');
      assert.equal(e.evaluate('feature', 'default'), 'feature-value');
    });

    it('returns default for unknown', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      assert.equal(e.evaluate('unknown', 42), 42);
    });
  });

  describe('bulkLoad', () => {
    it('loads multiple features', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.bulkLoad({ 'feat-a': true, 'feat-b': false });
      assert.equal(e.isEnabled('feat-a'), true);
      assert.equal(e.isEnabled('feat-b'), false);
    });

    it('overwrites existing', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('feat-a', false);
      e.bulkLoad({ 'feat-a': true });
      assert.equal(e.isEnabled('feat-a'), true);
    });
  });

  describe('getEnabledFeatures', () => {
    it('returns empty array initially', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      assert.deepEqual(e.getEnabledFeatures(), []);
    });

    it('returns only enabled features', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('a', true);
      e.register('b', false);
      e.register('c', true);
      const enabled = e.getEnabledFeatures();
      assert.ok(enabled.includes('a'));
      assert.ok(!enabled.includes('b'));
      assert.ok(enabled.includes('c'));
    });
  });

  describe('reset', () => {
    it('clears all features', () => {
      const e = new GrowthbookFeatureFlagEvaluator();
      e.register('feature', true);
      e.reset();
      assert.equal(e.isEnabled('feature'), false);
      assert.equal(e.getEnabledFeatures().length, 0);
    });
  });
});
