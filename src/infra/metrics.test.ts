import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Metrics } from './metrics';

describe('Metrics', () => {
  it('should increment counter', () => {
    const metrics = new Metrics();

    metrics.increment('requests');
    metrics.increment('requests');
    metrics.increment('requests', 3);

    assert.strictEqual(metrics.getCounter('requests'), 5);
  });

  it('should record gauge value', () => {
    const metrics = new Metrics();

    metrics.gauge('memory', 100);
    assert.strictEqual(metrics.getGauge('memory'), 100);

    metrics.gauge('memory', 200);
    assert.strictEqual(metrics.getGauge('memory'), 200);
  });

  it('should record histogram values', () => {
    const metrics = new Metrics();

    metrics.histogram('response_time', 100);
    metrics.histogram('response_time', 200);
    metrics.histogram('response_time', 150);

    const stats = metrics.getHistogram('response_time');
    assert.strictEqual(stats.count, 3);
    assert.strictEqual(stats.sum, 450);
    assert.strictEqual(stats.min, 100);
    assert.strictEqual(stats.max, 200);
    assert.strictEqual(stats.avg, 150);
  });

  it('should reset metrics', () => {
    const metrics = new Metrics();

    metrics.increment('test');
    metrics.gauge('value', 42);
    metrics.reset();

    assert.strictEqual(metrics.getCounter('test'), 0);
    assert.strictEqual(metrics.getGauge('value'), undefined);
  });

  it('should get all metrics', () => {
    const metrics = new Metrics();

    metrics.increment('counter1');
    metrics.gauge('gauge1', 10);

    const all = metrics.getAll();
    assert.ok(all.counters);
    assert.ok(all.gauges);
  });
});
