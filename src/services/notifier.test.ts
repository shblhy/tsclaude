/**
 * Notifier 单元测试 (Feature 364)
 *
 * 对应 Claude Code 的 services/notifier.ts
 * 测试桌面通知：阈值判断、消息格式化、方法解析。
 */
import { describe, it, expect } from 'vitest';
import { Notifier, detectTerminal, formatNotificationMessage } from './notifier.js';

describe('formatNotificationMessage', () => {
  it('formats seconds correctly', () => {
    const msg = formatNotificationMessage('Task done', 5000);
    expect(msg).toContain('5.0s');
    expect(msg).toContain('Task done');
  });

  it('formats minutes correctly', () => {
    const msg = formatNotificationMessage('Build complete', 90000);
    expect(msg).toContain('1m');
    expect(msg).toContain('30s');
  });

  it('handles fractional seconds', () => {
    const msg = formatNotificationMessage('Done', 2500);
    expect(msg).toContain('2.5s');
  });
});

describe('detectTerminal', () => {
  it('returns a string', () => {
    const terminal = detectTerminal();
    expect(typeof terminal).toBe('string');
  });
});

describe('Notifier', () => {
  describe('constructor defaults', () => {
    it('has 30s default threshold', () => {
      const n = new Notifier();
      expect(n.getThreshold()).toBe(30000);
    });

    it('is enabled by default', () => {
      const n = new Notifier();
      expect(n.isEnabled()).toBe(true);
    });

    it('defaults to auto method', () => {
      const n = new Notifier();
      expect(n.getMethod()).toBe('auto');
    });
  });

  describe('shouldNotify', () => {
    it('returns false when disabled', () => {
      const n = new Notifier({ enabled: false });
      expect(n.shouldNotify(60000)).toBe(false);
    });

    it('returns false when method is disabled', () => {
      const n = new Notifier({ method: 'disabled' });
      expect(n.shouldNotify(60000)).toBe(false);
    });

    it('returns false below threshold', () => {
      const n = new Notifier({ thresholdMs: 30000 });
      expect(n.shouldNotify(29999)).toBe(false);
    });

    it('returns true at threshold', () => {
      const n = new Notifier({ thresholdMs: 30000 });
      expect(n.shouldNotify(30000)).toBe(true);
    });

    it('returns true above threshold', () => {
      const n = new Notifier({ thresholdMs: 30000 });
      expect(n.shouldNotify(60000)).toBe(true);
    });
  });

  describe('configuration', () => {
    it('allows changing threshold', () => {
      const n = new Notifier();
      n.setThreshold(5000);
      expect(n.getThreshold()).toBe(5000);
    });

    it('allows toggling enabled', () => {
      const n = new Notifier({ enabled: true });
      n.setEnabled(false);
      expect(n.isEnabled()).toBe(false);
    });

    it('allows changing method', () => {
      const n = new Notifier();
      n.setMethod('bell');
      expect(n.getMethod()).toBe('bell');
    });
  });

  describe('notification sequences', () => {
    it('getBellSequence returns bell char', () => {
      const n = new Notifier();
      expect(n.getBellSequence()).toBe('\x07');
    });

    it('getITerm2Sequence contains message', () => {
      const n = new Notifier();
      const seq = n.getITerm2Sequence('hello');
      expect(seq).toContain('hello');
    });

    it('getNotifyCommand returns array', () => {
      const n = new Notifier();
      const cmd = n.getNotifyCommand('msg', 'Title');
      expect(Array.isArray(cmd)).toBe(true);
      expect(cmd.length).toBeGreaterThan(0);
    });
  });

  describe('notification history', () => {
    it('records notifications', () => {
      const n = new Notifier();
      n.recordNotification('Task done', 5000);
      const history = n.getHistory();
      expect(history.length).toBe(1);
      expect(history[0].message).toBe('Task done');
      expect(history[0].duration).toBe(5000);
    });

    it('clears history', () => {
      const n = new Notifier();
      n.recordNotification('test', 1000);
      n.clearHistory();
      expect(n.getHistory().length).toBe(0);
    });

    it('history is a copy', () => {
      const n = new Notifier();
      n.recordNotification('test', 1000);
      const h1 = n.getHistory();
      const h2 = n.getHistory();
      expect(h1).not.toBe(h2);
    });
  });
});
