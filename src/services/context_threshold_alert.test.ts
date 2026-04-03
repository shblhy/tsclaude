/**
 * TDD: ContextThresholdAlert - 上下文用量阈值告警测试
 *
 * 对应 Claude Code 中上下文窗口使用率告警：
 * - 多级阈值（warn/critical/max）
 * - 百分比计算
 * - 每个阈值只告警一次（防止重复告警）
 * - 重置后可再次告警
 *
 * 运行: npx tsx --test src/services/context_threshold_alert.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { ContextThresholdAlert } from './context_threshold_alert.js';

describe('ContextThresholdAlert', () => {
  let alert: ContextThresholdAlert;
  const maxTokens = 200000;

  beforeEach(() => {
    alert = new ContextThresholdAlert({
      maxTokens,
      thresholds: {
        warn: 0.7,
        critical: 0.85,
        max: 0.95,
      },
    });
  });

  describe('getUsagePercent', () => {
    it('should calculate usage percentage correctly', () => {
      const pct = alert.getUsagePercent(100000);
      assert.equal(pct, 0.5);
    });

    it('should return 0 for 0 tokens', () => {
      assert.equal(alert.getUsagePercent(0), 0);
    });

    it('should return 1.0 for full capacity', () => {
      assert.equal(alert.getUsagePercent(maxTokens), 1.0);
    });

    it('should cap at 1.0 when over capacity', () => {
      assert.equal(alert.getUsagePercent(maxTokens * 2), 1.0);
    });
  });

  describe('check', () => {
    it('should return null when below warn threshold', () => {
      const result = alert.check(100000); // 50%
      assert.equal(result, null);
    });

    it('should return warn level at 70% usage', () => {
      const result = alert.check(140001); // just over 70%
      assert.ok(result !== null);
      assert.equal(result!.level, 'warn');
    });

    it('should return critical level at 85% usage', () => {
      const result = alert.check(170001); // just over 85%
      assert.ok(result !== null);
      assert.equal(result!.level, 'critical');
    });

    it('should return max level at 95% usage', () => {
      const result = alert.check(190001); // just over 95%
      assert.ok(result !== null);
      assert.equal(result!.level, 'max');
    });

    it('should not fire same level twice', () => {
      alert.check(140001); // fires warn
      const second = alert.check(141000); // still in warn range
      assert.equal(second, null);
    });

    it('should escalate from warn to critical', () => {
      alert.check(140001); // fires warn
      const result = alert.check(170001); // fires critical
      assert.ok(result !== null);
      assert.equal(result!.level, 'critical');
    });

    it('should include usage stats in alert', () => {
      const result = alert.check(140001);
      assert.ok(result !== null);
      assert.ok(typeof result!.usedTokens === 'number');
      assert.ok(typeof result!.percent === 'number');
    });
  });

  describe('getFiredAlerts', () => {
    it('should return empty initially', () => {
      assert.equal(alert.getFiredAlerts().length, 0);
    });

    it('should track fired alerts', () => {
      alert.check(140001);
      alert.check(170001);
      assert.equal(alert.getFiredAlerts().length, 2);
    });
  });

  describe('reset', () => {
    it('should allow re-firing alerts after reset', () => {
      alert.check(140001); // fires warn
      alert.reset();
      const result = alert.check(140001); // should fire again
      assert.ok(result !== null);
      assert.equal(result!.level, 'warn');
    });

    it('should clear fired alert history', () => {
      alert.check(140001);
      alert.reset();
      assert.equal(alert.getFiredAlerts().length, 0);
    });
  });

  describe('isAboveThreshold', () => {
    it('should return false below all thresholds', () => {
      assert.equal(alert.isAboveThreshold(50000, 'warn'), false);
    });

    it('should return true when above specified threshold', () => {
      assert.equal(alert.isAboveThreshold(150000, 'warn'), true);
    });

    it('should correctly evaluate critical threshold', () => {
      assert.equal(alert.isAboveThreshold(170001, 'critical'), true);
      assert.equal(alert.isAboveThreshold(160000, 'critical'), false);
    });
  });
});
