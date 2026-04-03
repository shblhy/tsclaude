/**
 * TelemetryBatcher 测试
 *
 * 对应 Claude Code 的遥测批量上报机制
 * 将遥测事件批量缓冲，按数量或时间间隔触发上报
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TelemetryBatcher } from './telemetry_batcher.js';

describe('TelemetryBatcher', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('基本批量收集', () => {
    it('添加单个事件不立即触发上报', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 5, flushIntervalMs: 1000, onFlush: flush });
      batcher.add({ name: 'event', data: {}, timestamp: Date.now() });
      expect(flush).not.toHaveBeenCalled();
    });

    it('达到批量大小时立即触发上报', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 3, flushIntervalMs: 10000, onFlush: flush });
      batcher.add({ name: 'e1', data: {}, timestamp: 1 });
      batcher.add({ name: 'e2', data: {}, timestamp: 2 });
      batcher.add({ name: 'e3', data: {}, timestamp: 3 });
      expect(flush).toHaveBeenCalledOnce();
      expect(flush).toHaveBeenCalledWith([
        { name: 'e1', data: {}, timestamp: 1 },
        { name: 'e2', data: {}, timestamp: 2 },
        { name: 'e3', data: {}, timestamp: 3 },
      ]);
    });

    it('批量上报后队列清空', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 2, flushIntervalMs: 10000, onFlush: flush });
      batcher.add({ name: 'e1', data: {}, timestamp: 1 });
      batcher.add({ name: 'e2', data: {}, timestamp: 2 });
      batcher.add({ name: 'e3', data: {}, timestamp: 3 });
      // 第三个事件是第二批的开始
      expect(flush).toHaveBeenCalledOnce();
      expect(batcher.pendingCount()).toBe(1);
    });
  });

  describe('定时上报', () => {
    it('到达 flushInterval 时自动上报剩余事件', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 100, flushIntervalMs: 5000, onFlush: flush });
      batcher.start();
      batcher.add({ name: 'e1', data: {}, timestamp: 1 });
      batcher.add({ name: 'e2', data: {}, timestamp: 2 });
      vi.advanceTimersByTime(5000);
      expect(flush).toHaveBeenCalledOnce();
      batcher.stop();
    });

    it('没有事件时定时器不触发 flush', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 100, flushIntervalMs: 5000, onFlush: flush });
      batcher.start();
      vi.advanceTimersByTime(5000);
      expect(flush).not.toHaveBeenCalled();
      batcher.stop();
    });
  });

  describe('手动 flush', () => {
    it('手动 flush 上报所有待发事件', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 100, flushIntervalMs: 10000, onFlush: flush });
      batcher.add({ name: 'e1', data: {}, timestamp: 1 });
      batcher.add({ name: 'e2', data: {}, timestamp: 2 });
      batcher.flush();
      expect(flush).toHaveBeenCalledWith([
        { name: 'e1', data: {}, timestamp: 1 },
        { name: 'e2', data: {}, timestamp: 2 },
      ]);
      expect(batcher.pendingCount()).toBe(0);
    });

    it('队列为空时 flush 不调用 onFlush', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 100, flushIntervalMs: 10000, onFlush: flush });
      batcher.flush();
      expect(flush).not.toHaveBeenCalled();
    });
  });

  describe('stop', () => {
    it('stop 时刷新剩余事件', () => {
      const flush = vi.fn();
      const batcher = new TelemetryBatcher({ maxBatchSize: 100, flushIntervalMs: 10000, onFlush: flush });
      batcher.start();
      batcher.add({ name: 'final', data: {}, timestamp: 1 });
      batcher.stop();
      expect(flush).toHaveBeenCalledWith([{ name: 'final', data: {}, timestamp: 1 }]);
    });
  });

  describe('pendingCount', () => {
    it('新建时 pendingCount 为 0', () => {
      const batcher = new TelemetryBatcher({ maxBatchSize: 10, flushIntervalMs: 1000, onFlush: vi.fn() });
      expect(batcher.pendingCount()).toBe(0);
    });

    it('添加事件后 pendingCount 增加', () => {
      const batcher = new TelemetryBatcher({ maxBatchSize: 100, flushIntervalMs: 1000, onFlush: vi.fn() });
      batcher.add({ name: 'e', data: {}, timestamp: 1 });
      batcher.add({ name: 'e', data: {}, timestamp: 2 });
      expect(batcher.pendingCount()).toBe(2);
    });
  });
});
