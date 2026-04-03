import { describe, it, expect } from 'vitest';
import { addCacheBreakpoints } from './cache_breakpoints';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

function makeMessages(count: number): MessageParam[] {
  return Array.from({ length: count }, (_, i) => ({
    role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
    content: `message ${i + 1}`,
  }));
}

function hasCacheControl(msg: MessageParam): boolean {
  const content = msg.content;
  if (typeof content === 'string') return false;
  if (Array.isArray(content)) {
    return content.some((b: any) => b.cache_control?.type === 'ephemeral');
  }
  return false;
}

describe('addCacheBreakpoints', () => {
  describe('few-messages', () => {
    it('empty-returns-empty', () => {
      expect(addCacheBreakpoints([])).toEqual([]);
    });
    it('less-than-4-no-breakpoints', () => {
      const msgs = makeMessages(3);
      const result = addCacheBreakpoints(msgs);
      expect(result.every(m => !hasCacheControl(m))).toBe(true);
    });
    it('exactly-3-returns-3', () => {
      const msgs = makeMessages(3);
      expect(addCacheBreakpoints(msgs).length).toBe(3);
    });
  });

  describe('at-least-4-messages', () => {
    it('4-messages-has-breakpoints', () => {
      const msgs = makeMessages(4);
      const result = addCacheBreakpoints(msgs);
      // At least one message should have cache_control
      expect(result.some(m => hasCacheControl(m))).toBe(true);
    });
    it('does-not-modify-original', () => {
      const msgs = makeMessages(4);
      const original = msgs.map(m => ({ ...m }));
      addCacheBreakpoints(msgs);
      expect(msgs[0].content).toBe(original[0].content);
    });
    it('result-same-length', () => {
      const msgs = makeMessages(6);
      expect(addCacheBreakpoints(msgs).length).toBe(6);
    });
    it('second-to-last-has-breakpoint', () => {
      const msgs = makeMessages(4);
      const result = addCacheBreakpoints(msgs);
      // Second to last (index len-2 = 2) should have cache_control
      expect(hasCacheControl(result[2])).toBe(true);
    });
    it('fourth-to-last-has-breakpoint', () => {
      const msgs = makeMessages(4);
      const result = addCacheBreakpoints(msgs);
      // Fourth to last (index len-4 = 0) should have cache_control
      expect(hasCacheControl(result[0])).toBe(true);
    });
    it('last-message-no-breakpoint', () => {
      const msgs = makeMessages(4);
      const result = addCacheBreakpoints(msgs);
      expect(hasCacheControl(result[result.length - 1])).toBe(false);
    });
  });

  describe('string-content-converted', () => {
    it('string-content-becomes-array', () => {
      const msgs: MessageParam[] = [
        { role: 'user', content: 'msg1' },
        { role: 'assistant', content: 'msg2' },
        { role: 'user', content: 'msg3' },
        { role: 'assistant', content: 'msg4' },
      ];
      const result = addCacheBreakpoints(msgs);
      const withBreakpoint = result.filter(m => hasCacheControl(m));
      // The ones with breakpoints should have array content
      for (const m of withBreakpoint) {
        expect(Array.isArray(m.content)).toBe(true);
      }
    });
  });
});
