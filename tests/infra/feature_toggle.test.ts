import { describe, it } from 'node:test';
import assert from 'node:assert';
import { FeatureToggle } from '../../src/infra/feature_toggle.js';

describe('FeatureToggle', () => {
  it('should enable and check features', () => {
    const toggle = new FeatureToggle();
    toggle.enable('feature-a');

    assert.strictEqual(toggle.isEnabled('feature-a'), true);
    assert.strictEqual(toggle.isEnabled('feature-b'), false);
  });

  it('should disable features', () => {
    const toggle = new FeatureToggle();
    toggle.enable('feature-a');
    toggle.disable('feature-a');

    assert.strictEqual(toggle.isEnabled('feature-a'), false);
  });

  it('should support percentage rollout', () => {
    const toggle = new FeatureToggle();
    toggle.enableForPercentage('feature-a', 50);

    const results = new Set<boolean>();
    for (let i = 0; i < 100; i++) {
      results.add(toggle.isEnabled('feature-a', `user-${i}`));
    }

    assert.ok(results.has(true));
    assert.ok(results.has(false));
  });

  it('should support user whitelist', () => {
    const toggle = new FeatureToggle();
    toggle.enableForUsers('feature-a', ['user-1', 'user-2']);

    assert.strictEqual(toggle.isEnabled('feature-a', 'user-1'), true);
    assert.strictEqual(toggle.isEnabled('feature-a', 'user-3'), false);
  });

  it('should list all features', () => {
    const toggle = new FeatureToggle();
    toggle.enable('feature-a');
    toggle.enable('feature-b');

    const features = toggle.list();
    assert.ok(features.includes('feature-a'));
    assert.ok(features.includes('feature-b'));
  });
});
