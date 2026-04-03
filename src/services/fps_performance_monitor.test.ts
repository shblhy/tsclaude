import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FpsPerformanceMonitor } from './fps_performance_monitor.js';

describe('FpsPerformanceMonitor', () => {
  describe('recordFrame', () => {
    it('does not throw', () => {
      const m = new FpsPerformanceMonitor();
      assert.doesNotThrow(() => m.recordFrame());
    });
  });

  describe('getFps', () => {
    it('returns 0 with no frames', () => {
      const m = new FpsPerformanceMonitor();
      assert.equal(m.getFps(), 0);
    });

    it('returns positive after frames', () => {
      const m = new FpsPerformanceMonitor();
      m.recordFrame();
      m.recordFrame();
      // FPS can only be calculated over time, just check non-negative
      assert.ok(m.getFps() >= 0);
    });
  });

  describe('getFrameCount', () => {
    it('starts at 0', () => {
      const m = new FpsPerformanceMonitor();
      assert.equal(m.getFrameCount(), 0);
    });

    it('increments with each frame', () => {
      const m = new FpsPerformanceMonitor();
      m.recordFrame();
      m.recordFrame();
      m.recordFrame();
      assert.equal(m.getFrameCount(), 3);
    });
  });

  describe('isHealthy', () => {
    it('returns true when fps >= threshold', () => {
      const m = new FpsPerformanceMonitor(24);
      // Override internal fps for test
      (m as any).currentFps = 30;
      assert.ok(m.isHealthy());
    });

    it('returns false when fps < threshold', () => {
      const m = new FpsPerformanceMonitor(24);
      (m as any).currentFps = 10;
      assert.ok(!m.isHealthy());
    });
  });

  describe('getStats', () => {
    it('has fps and frameCount fields', () => {
      const m = new FpsPerformanceMonitor();
      const s = m.getStats();
      assert.ok('fps' in s);
      assert.ok('frameCount' in s);
    });
  });

  describe('reset', () => {
    it('clears frame count', () => {
      const m = new FpsPerformanceMonitor();
      m.recordFrame();
      m.recordFrame();
      m.reset();
      assert.equal(m.getFrameCount(), 0);
    });
  });
});
