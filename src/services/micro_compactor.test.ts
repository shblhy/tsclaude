/**
 * MicroCompactor 单元测试
 * TDD: 先写测试
 *
 * 对应 Claude Code 三级压缩策略的第三级：Micro Compact
 * 清理过期的工具执行结果，持续微调上下文占用
 */
import { describe, it, expect } from 'vitest';
import { MicroCompactor, type MicroCompactionResult } from './micro_compactor.js';

const now = Date.now();
const old = now - 10 * 60 * 1000; // 10 minutes ago

describe('MicroCompactor', () => {
  const compactor = new MicroCompactor({ maxToolResultAge: 5 * 60 * 1000 }); // 5 min

  describe('compact', () => {
    it('returns messages unchanged when no tool results to prune', () => {
      const messages = [
        { role: 'user' as const, content: 'Hello', timestamp: now },
        { role: 'assistant' as const, content: 'Hi there', timestamp: now },
      ];
      const result = compactor.compact(messages);
      expect(result.pruned).toBe(0);
      expect(result.messages).toHaveLength(2);
    });

    it('prunes old tool result content', () => {
      const messages = [
        { role: 'user' as const, content: 'run tool', timestamp: old },
        {
          role: 'tool_result' as const,
          content: 'x'.repeat(5000),
          timestamp: old,
          toolName: 'Read',
        },
        { role: 'user' as const, content: 'what next?', timestamp: now },
      ];
      const result = compactor.compact(messages);
      expect(result.pruned).toBeGreaterThan(0);
    });

    it('keeps recent tool results', () => {
      const messages = [
        {
          role: 'tool_result' as const,
          content: 'recent result',
          timestamp: now - 60_000, // 1 minute ago
          toolName: 'Bash',
        },
      ];
      const result = compactor.compact(messages);
      expect(result.pruned).toBe(0);
      expect(result.messages[0].content).toBe('recent result');
    });

    it('replaces old tool result content with truncated placeholder', () => {
      const messages = [
        {
          role: 'tool_result' as const,
          content: 'x'.repeat(2000),
          timestamp: old,
          toolName: 'Read',
        },
      ];
      const result = compactor.compact(messages);
      expect(result.pruned).toBeGreaterThan(0);
      const pruned = result.messages[0];
      expect(pruned.content.length).toBeLessThan(2000);
      expect(pruned.content).toContain('[truncated]');
    });
  });

  describe('getTokensFreed', () => {
    it('estimates tokens freed from pruned content', () => {
      const messages = [
        {
          role: 'tool_result' as const,
          content: 'x'.repeat(4000), // ~1000 tokens
          timestamp: old,
          toolName: 'Read',
        },
      ];
      const result = compactor.compact(messages);
      expect(result.tokensFreed).toBeGreaterThan(0);
    });
  });

  describe('shouldTrigger', () => {
    it('triggers based on interval', () => {
      const c = new MicroCompactor({ triggerIntervalMs: 1000 });
      const lastRun = now - 2000; // 2 seconds ago
      expect(c.shouldTrigger(lastRun, now)).toBe(true);
    });

    it('does not trigger before interval', () => {
      const c = new MicroCompactor({ triggerIntervalMs: 10000 });
      const lastRun = now - 1000; // 1 second ago
      expect(c.shouldTrigger(lastRun, now)).toBe(false);
    });

    it('always triggers when lastRun is 0 (never run)', () => {
      const c = new MicroCompactor();
      expect(c.shouldTrigger(0, now)).toBe(true);
    });
  });

  describe('stats', () => {
    it('accumulates total tokens freed', () => {
      const c = new MicroCompactor({ maxToolResultAge: 5 * 60 * 1000 });
      const messages = [
        {
          role: 'tool_result' as const,
          content: 'x'.repeat(4000),
          timestamp: old,
          toolName: 'Read',
        },
      ];
      c.compact(messages);
      c.compact(messages);
      expect(c.getStats().totalTokensFreed).toBeGreaterThan(0);
      expect(c.getStats().runCount).toBe(2);
    });
  });
});
