import { describe, it, expect } from 'bun:test';
import { MetricsCollector } from './metrics_collector.js';

describe('MetricsCollector', () => {
  it('should record API call latency', () => {
    const metrics = new MetricsCollector();
    metrics.recordApiCall(100);
    metrics.recordApiCall(200);
    expect(metrics.getAverageApiLatency()).toBe(150);
  });

  it('should track tool execution time', () => {
    const metrics = new MetricsCollector();
    metrics.recordToolExecution('Read', 50);
    metrics.recordToolExecution('Read', 100);
    expect(metrics.getToolStats('Read')).toEqual({ count: 2, avgTime: 75 });
  });

  it('should accumulate token usage', () => {
    const metrics = new MetricsCollector();
    metrics.recordTokens(1000, 500);
    metrics.recordTokens(2000, 1000);
    expect(metrics.getTotalTokens()).toEqual({ input: 3000, output: 1500 });
  });

  it('should return empty stats for unknown tool', () => {
    const metrics = new MetricsCollector();
    expect(metrics.getToolStats('Unknown')).toEqual({ count: 0, avgTime: 0 });
  });
});
