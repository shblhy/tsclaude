/**
 * TDD 测试：TokenVelocityAnalyzer
 * 分析 Token 消耗速率，检测异常消耗模式
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TokenVelocityAnalyzer,
  type TokenSample,
  type VelocityReport,
} from './token_velocity_analyzer.js';

describe('TokenVelocityAnalyzer', () => {
  const analyzer = new TokenVelocityAnalyzer();

  // ── record ──────────────────────────────────────────────────────────────────

  it('record: accepts token samples', () => {
    analyzer.reset();
    analyzer.record({ tokens: 500, timestampMs: 1000 });
    const report = analyzer.report();
    assert.equal(report.sampleCount, 1);
  });

  it('record: accumulates multiple samples', () => {
    analyzer.reset();
    analyzer.record({ tokens: 100, timestampMs: 1000 });
    analyzer.record({ tokens: 200, timestampMs: 2000 });
    const report = analyzer.report();
    assert.equal(report.sampleCount, 2);
    assert.equal(report.totalTokens, 300);
  });

  // ── report ──────────────────────────────────────────────────────────────────

  it('report: tokensPerSecond is 0 with one sample', () => {
    analyzer.reset();
    analyzer.record({ tokens: 300, timestampMs: 1000 });
    const report = analyzer.report();
    assert.equal(report.tokensPerSecond, 0);
  });

  it('report: calculates tokensPerSecond over window', () => {
    analyzer.reset();
    // 1000 tokens over 10 seconds = 100 tok/s
    analyzer.record({ tokens: 0, timestampMs: 0 });
    analyzer.record({ tokens: 1000, timestampMs: 10000 });
    const report = analyzer.report();
    assert.equal(report.tokensPerSecond, 100);
  });

  it('report: peakTokensPerTurn is max single sample', () => {
    analyzer.reset();
    analyzer.record({ tokens: 100, timestampMs: 1000 });
    analyzer.record({ tokens: 900, timestampMs: 2000 });
    analyzer.record({ tokens: 50, timestampMs: 3000 });
    const report = analyzer.report();
    assert.equal(report.peakTokensPerTurn, 900);
  });

  it('report: empty analyzer returns zero report', () => {
    analyzer.reset();
    const report = analyzer.report();
    assert.equal(report.sampleCount, 0);
    assert.equal(report.totalTokens, 0);
    assert.equal(report.tokensPerSecond, 0);
  });

  // ── isAnomalous ─────────────────────────────────────────────────────────────

  it('isAnomalous: returns false when within normal range', () => {
    analyzer.reset();
    for (let i = 0; i < 5; i++) {
      analyzer.record({ tokens: 300, timestampMs: i * 1000 });
    }
    assert.ok(!analyzer.isAnomalous());
  });

  it('isAnomalous: returns true when last sample is 5x average', () => {
    analyzer.reset();
    // Establish baseline
    for (let i = 0; i < 5; i++) {
      analyzer.record({ tokens: 100, timestampMs: i * 1000 });
    }
    // Spike: 5x average
    analyzer.record({ tokens: 2500, timestampMs: 6000 });
    assert.ok(analyzer.isAnomalous());
  });

  it('isAnomalous: returns false with fewer than 3 samples', () => {
    analyzer.reset();
    analyzer.record({ tokens: 9999, timestampMs: 0 });
    assert.ok(!analyzer.isAnomalous());
  });

  // ── windowedRate ────────────────────────────────────────────────────────────

  it('windowedRate: returns rate for last N samples', () => {
    analyzer.reset();
    analyzer.record({ tokens: 100, timestampMs: 0 });
    analyzer.record({ tokens: 100, timestampMs: 1000 });
    analyzer.record({ tokens: 1000, timestampMs: 2000 }); // spike
    // Last 2 samples: 1100 tokens over 2000ms = 550 tok/s
    const rate = analyzer.windowedRate(2);
    assert.ok(rate > 0);
  });
});
