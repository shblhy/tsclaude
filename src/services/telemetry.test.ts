/**
 * TelemetryService 单元测试 (Feature 367)
 *
 * 对应 Claude Code 的遥测/使用统计机制
 * 测试事件追踪、禁用控制、全局单例。
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TelemetryService, isTelemetryEnabled, globalTelemetry } from './telemetry.js';

describe('isTelemetryEnabled', () => {
  const original = process.env['TSCLAUDE_TELEMETRY'];

  afterEach(() => {
    if (original === undefined) {
      delete process.env['TSCLAUDE_TELEMETRY'];
    } else {
      process.env['TSCLAUDE_TELEMETRY'] = original;
    }
  });

  it('returns true when env var is not set', () => {
    delete process.env['TSCLAUDE_TELEMETRY'];
    expect(isTelemetryEnabled()).toBe(true);
  });

  it('returns false for "off"', () => {
    process.env['TSCLAUDE_TELEMETRY'] = 'off';
    expect(isTelemetryEnabled()).toBe(false);
  });

  it('returns false for "0"', () => {
    process.env['TSCLAUDE_TELEMETRY'] = '0';
    expect(isTelemetryEnabled()).toBe(false);
  });

  it('returns false for "false"', () => {
    process.env['TSCLAUDE_TELEMETRY'] = 'false';
    expect(isTelemetryEnabled()).toBe(false);
  });

  it('is case insensitive for disabled values', () => {
    process.env['TSCLAUDE_TELEMETRY'] = 'OFF';
    expect(isTelemetryEnabled()).toBe(false);
  });

  it('returns true for other values like "on"', () => {
    process.env['TSCLAUDE_TELEMETRY'] = 'on';
    expect(isTelemetryEnabled()).toBe(true);
  });
});

describe('TelemetryService', () => {
  let telemetry: TelemetryService;

  beforeEach(() => {
    delete process.env['TSCLAUDE_TELEMETRY'];
    telemetry = new TelemetryService();
  });

  describe('track', () => {
    it('records events when enabled', () => {
      telemetry.track('command_used', { command: '/help' });
      expect(telemetry.eventCount).toBe(1);
    });

    it('records event name and data', () => {
      telemetry.track('api_call', { model: 'claude-3' });
      const events = telemetry.getEvents();
      expect(events[0].name).toBe('api_call');
      expect(events[0].data).toEqual({ model: 'claude-3' });
    });

    it('records timestamp', () => {
      const before = Date.now();
      telemetry.track('test_event', {});
      const after = Date.now();

      const events = telemetry.getEvents();
      expect(events[0].timestamp).toBeGreaterThanOrEqual(before);
      expect(events[0].timestamp).toBeLessThanOrEqual(after);
    });

    it('tracks multiple events in order', () => {
      telemetry.track('event_1', {});
      telemetry.track('event_2', {});
      telemetry.track('event_3', {});

      const events = telemetry.getEvents();
      expect(events.length).toBe(3);
      expect(events[0].name).toBe('event_1');
      expect(events[2].name).toBe('event_3');
    });
  });

  describe('getEvents', () => {
    it('returns copy of events', () => {
      telemetry.track('test', {});
      const e1 = telemetry.getEvents();
      const e2 = telemetry.getEvents();
      expect(e1).not.toBe(e2);
    });

    it('returns empty array initially', () => {
      expect(telemetry.getEvents()).toEqual([]);
    });
  });

  describe('clearEvents', () => {
    it('empties event queue', () => {
      telemetry.track('event', {});
      telemetry.clearEvents();
      expect(telemetry.eventCount).toBe(0);
      expect(telemetry.getEvents()).toEqual([]);
    });
  });

  describe('eventCount', () => {
    it('reflects current event count', () => {
      expect(telemetry.eventCount).toBe(0);
      telemetry.track('e1', {});
      expect(telemetry.eventCount).toBe(1);
      telemetry.track('e2', {});
      expect(telemetry.eventCount).toBe(2);
    });
  });
});

describe('globalTelemetry', () => {
  it('is a TelemetryService instance', () => {
    expect(globalTelemetry).toBeInstanceOf(TelemetryService);
  });

  it('has isEnabled property', () => {
    expect(typeof globalTelemetry.isEnabled).toBe('boolean');
  });
});
