import { describe, it } from 'node:test';
import assert from 'node:assert';
import { CostEstimator } from './cost_estimator.js';

describe('CostEstimator', () => {
  it('should estimate cost for Haiku', () => {
    const estimator = new CostEstimator();
    const cost = estimator.estimate('claude-3-haiku-20240307', 1000, 500);
    assert.ok(cost > 0);
    assert.ok(cost < 0.01);
  });

  it('should estimate cost for Sonnet', () => {
    const estimator = new CostEstimator();
    const cost = estimator.estimate('claude-3-5-sonnet-20241022', 1000, 500);
    assert.ok(cost > 0);
  });

  it('should estimate cost for Opus', () => {
    const estimator = new CostEstimator();
    const cost = estimator.estimate('claude-3-opus-20240229', 1000, 500);
    assert.ok(cost > 0);
  });

  it('should return higher cost for more tokens', () => {
    const estimator = new CostEstimator();
    const cost1 = estimator.estimate('claude-3-haiku-20240307', 1000, 500);
    const cost2 = estimator.estimate('claude-3-haiku-20240307', 10000, 5000);
    assert.ok(cost2 > cost1);
  });

  it('should format cost as USD', () => {
    const estimator = new CostEstimator();
    const formatted = estimator.formatCost(0.12345);
    assert.strictEqual(formatted, '$0.12');
  });

  it('should estimate from prompt text', () => {
    const estimator = new CostEstimator();
    const cost = estimator.estimateFromPrompt('claude-3-haiku-20240307', 'Hello world');
    assert.ok(cost > 0);
  });

  it('should track total cost', () => {
    const estimator = new CostEstimator();
    estimator.addUsage('claude-3-haiku-20240307', 1000, 500);
    estimator.addUsage('claude-3-haiku-20240307', 2000, 1000);
    const total = estimator.getTotalCost();
    assert.ok(total > 0);
  });

  it('should reset total cost', () => {
    const estimator = new CostEstimator();
    estimator.addUsage('claude-3-haiku-20240307', 1000, 500);
    estimator.reset();
    assert.strictEqual(estimator.getTotalCost(), 0);
  });
});
