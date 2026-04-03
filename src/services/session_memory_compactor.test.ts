/**
 * SessionMemoryCompactor 单元测试
 * TDD: 先写测试
 *
 * 对应 Claude Code 三级压缩策略的第二级：Session Memory Compact
 * 在 Auto Compact 后仍上下文紧张时进行基于模板的轻量压缩
 */
import { describe, it, expect } from 'vitest';
import {
  SessionMemoryCompactor,
  type CompactionInput,
  type CompactionResult,
} from './session_memory_compactor.js';

const makeMessages = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
    content: `Message ${i + 1}: ${'x'.repeat(100)}`,
    tokenCount: 50,
  }));

describe('SessionMemoryCompactor', () => {
  const compactor = new SessionMemoryCompactor();

  describe('compact', () => {
    it('returns original messages when count is below threshold', () => {
      const input: CompactionInput = {
        messages: makeMessages(4),
        maxMessages: 20,
        usageRatio: 0.5,
      };
      const result = compactor.compact(input);
      expect(result.compacted).toBe(false);
      expect(result.messages).toHaveLength(4);
    });

    it('compacts when usage ratio exceeds threshold', () => {
      const messages = makeMessages(20);
      const input: CompactionInput = {
        messages,
        maxMessages: 20,
        usageRatio: 0.85,
      };
      const result = compactor.compact(input);
      expect(result.compacted).toBe(true);
      expect(result.messages.length).toBeLessThan(messages.length);
    });

    it('always keeps the most recent messages', () => {
      const messages = makeMessages(20);
      const input: CompactionInput = {
        messages,
        maxMessages: 20,
        usageRatio: 0.9,
      };
      const result = compactor.compact(input);
      const lastOriginal = messages[messages.length - 1];
      const lastResult = result.messages[result.messages.length - 1];
      expect(lastResult.content).toBe(lastOriginal.content);
    });

    it('inserts summary message when compacting', () => {
      const messages = makeMessages(20);
      const input: CompactionInput = {
        messages,
        maxMessages: 20,
        usageRatio: 0.9,
      };
      const result = compactor.compact(input);
      const hasSummary = result.messages.some(m => m.isSummary === true);
      expect(hasSummary).toBe(true);
    });

    it('preserves at least minKeep recent messages', () => {
      const compactor = new SessionMemoryCompactor({ minKeep: 6 });
      const messages = makeMessages(20);
      const input: CompactionInput = {
        messages,
        maxMessages: 20,
        usageRatio: 0.95,
      };
      const result = compactor.compact(input);
      // Count non-summary messages
      const nonSummary = result.messages.filter(m => !m.isSummary);
      expect(nonSummary.length).toBeGreaterThanOrEqual(6);
    });
  });

  describe('estimateTokenReduction', () => {
    it('estimates positive token reduction after compaction', () => {
      const messages = makeMessages(20);
      const input: CompactionInput = {
        messages,
        maxMessages: 20,
        usageRatio: 0.9,
      };
      const result = compactor.compact(input);
      expect(result.tokensFreed).toBeGreaterThan(0);
    });

    it('zero tokens freed when no compaction', () => {
      const input: CompactionInput = {
        messages: makeMessages(4),
        maxMessages: 20,
        usageRatio: 0.5,
      };
      const result = compactor.compact(input);
      expect(result.tokensFreed).toBe(0);
    });
  });

  describe('getStats', () => {
    it('tracks compaction count', () => {
      const compactor = new SessionMemoryCompactor();
      const input: CompactionInput = {
        messages: makeMessages(20),
        maxMessages: 20,
        usageRatio: 0.9,
      };
      compactor.compact(input);
      compactor.compact(input);
      expect(compactor.getStats().compactionCount).toBe(2);
    });

    it('starts at zero', () => {
      const compactor = new SessionMemoryCompactor();
      expect(compactor.getStats().compactionCount).toBe(0);
      expect(compactor.getStats().totalTokensFreed).toBe(0);
    });
  });

  describe('shouldCompact', () => {
    it('returns true above threshold', () => {
      expect(compactor.shouldCompact(0.88)).toBe(true);
    });

    it('returns false below threshold', () => {
      expect(compactor.shouldCompact(0.7)).toBe(false);
    });

    it('returns true at exactly threshold', () => {
      const c = new SessionMemoryCompactor({ threshold: 0.8 });
      expect(c.shouldCompact(0.8)).toBe(true);
    });
  });
});
