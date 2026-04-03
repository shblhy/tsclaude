import { describe, it, expect } from 'vitest';
import { HookEventFilter } from './hook_event_filter';

describe('HookEventFilter', () => {
  const filter = new HookEventFilter();

  const events = [
    { type: 'PreToolUse', toolName: 'Bash', sessionId: 's1' },
    { type: 'PostToolUse', toolName: 'Read', sessionId: 's1' },
    { type: 'PreToolUse', toolName: 'Write', sessionId: 's2' },
    { type: 'Stop', toolName: undefined, sessionId: 's2' },
  ];

  describe('byType', () => {
    it('returns only events matching the given type', () => {
      const result = filter.byType(events, 'PreToolUse');
      expect(result.length).toBe(2);
      expect(result.every(e => e.type === 'PreToolUse')).toBe(true);
    });

    it('returns empty array when no events match', () => {
      expect(filter.byType(events, 'Notification')).toHaveLength(0);
    });
  });

  describe('bySession', () => {
    it('returns events for given session', () => {
      const result = filter.bySession(events, 's1');
      expect(result.length).toBe(2);
    });

    it('returns empty for unknown session', () => {
      expect(filter.bySession(events, 'unknown')).toHaveLength(0);
    });
  });

  describe('byToolName', () => {
    it('returns events for given tool', () => {
      const result = filter.byToolName(events, 'Bash');
      expect(result.length).toBe(1);
      expect(result[0].toolName).toBe('Bash');
    });

    it('excludes events with undefined toolName', () => {
      const result = filter.byToolName(events, undefined);
      expect(result.every(e => e.toolName === undefined)).toBe(true);
    });
  });

  describe('excludeType', () => {
    it('excludes events of given type', () => {
      const result = filter.excludeType(events, 'Stop');
      expect(result.every(e => e.type !== 'Stop')).toBe(true);
      expect(result.length).toBe(3);
    });
  });

  describe('deduplicate', () => {
    it('removes consecutive duplicate type+toolName events', () => {
      const dup = [
        { type: 'PreToolUse', toolName: 'Bash', sessionId: 's1' },
        { type: 'PreToolUse', toolName: 'Bash', sessionId: 's1' },
        { type: 'PostToolUse', toolName: 'Bash', sessionId: 's1' },
      ];
      const result = filter.deduplicate(dup);
      expect(result.length).toBe(2);
    });

    it('keeps non-consecutive duplicates', () => {
      const dup = [
        { type: 'PreToolUse', toolName: 'Bash', sessionId: 's1' },
        { type: 'PostToolUse', toolName: 'Bash', sessionId: 's1' },
        { type: 'PreToolUse', toolName: 'Bash', sessionId: 's1' },
      ];
      expect(filter.deduplicate(dup).length).toBe(3);
    });
  });
});
