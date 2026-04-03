import { describe, it, expect } from 'vitest';
import {
  parseTokenBudget,
  findTokenBudgetPositions,
  getBudgetContinuationMessage,
} from './token_budget.js';

describe('TokenBudget', () => {
  describe('parseTokenBudget', () => {
    describe('shorthand at start', () => {
      it('parses +500k at start of string', () => {
        expect(parseTokenBudget('+500k continue working')).toBe(500_000);
      });

      it('parses +2M at start', () => {
        expect(parseTokenBudget('+2M do the task')).toBe(2_000_000);
      });

      it('parses +1b at start', () => {
        expect(parseTokenBudget('+1b big task')).toBe(1_000_000_000);
      });

      it('parses decimal shorthand +1.5k', () => {
        expect(parseTokenBudget('+1.5k')).toBe(1500);
      });

      it('is case-insensitive for suffix', () => {
        expect(parseTokenBudget('+500K')).toBe(500_000);
        expect(parseTokenBudget('+2m')).toBe(2_000_000);
      });
    });

    describe('shorthand at end', () => {
      it('parses +500k at end of string', () => {
        expect(parseTokenBudget('do the task +500k')).toBe(500_000);
      });

      it('parses +2M at end with trailing punctuation', () => {
        expect(parseTokenBudget('implement this feature +2M.')).toBe(2_000_000);
      });
    });

    describe('verbose format', () => {
      it('parses "use 500k tokens"', () => {
        expect(parseTokenBudget('use 500k tokens')).toBe(500_000);
      });

      it('parses "spend 2M tokens"', () => {
        expect(parseTokenBudget('spend 2M tokens')).toBe(2_000_000);
      });

      it('parses verbose mid-sentence', () => {
        expect(parseTokenBudget('please use 100k tokens for this')).toBe(100_000);
      });

      it('parses "use 1b token" (singular)', () => {
        expect(parseTokenBudget('use 1b token')).toBe(1_000_000_000);
      });
    });

    describe('no match', () => {
      it('returns null for plain text', () => {
        expect(parseTokenBudget('just write the code')).toBeNull();
      });

      it('returns null for empty string', () => {
        expect(parseTokenBudget('')).toBeNull();
      });

      it('returns null for number without suffix', () => {
        expect(parseTokenBudget('use 500 tokens')).toBeNull();
      });
    });
  });

  describe('findTokenBudgetPositions', () => {
    it('returns empty array when no budget in text', () => {
      expect(findTokenBudgetPositions('just do the work')).toEqual([]);
    });

    it('finds shorthand at start', () => {
      const positions = findTokenBudgetPositions('+500k do the task');
      expect(positions.length).toBeGreaterThan(0);
      expect(positions[0].start).toBeGreaterThanOrEqual(0);
      expect(positions[0].end).toBeGreaterThan(positions[0].start);
    });

    it('finds verbose format position', () => {
      const text = 'please use 500k tokens for this task';
      const positions = findTokenBudgetPositions(text);
      expect(positions.length).toBeGreaterThan(0);
      const pos = positions[0];
      expect(text.substring(pos.start, pos.end)).toMatch(/use 500k tokens?/i);
    });

    it('returns array of {start, end} objects', () => {
      const positions = findTokenBudgetPositions('use 1M tokens');
      expect(positions.length).toBeGreaterThan(0);
      expect(positions[0]).toHaveProperty('start');
      expect(positions[0]).toHaveProperty('end');
    });
  });

  describe('getBudgetContinuationMessage', () => {
    it('returns non-empty message string', () => {
      const msg = getBudgetContinuationMessage(50, 50_000, 100_000);
      expect(msg.length).toBeGreaterThan(0);
    });

    it('includes percentage in message', () => {
      const msg = getBudgetContinuationMessage(75, 75_000, 100_000);
      expect(msg).toContain('75%');
    });

    it('includes formatted token counts', () => {
      const msg = getBudgetContinuationMessage(50, 500_000, 1_000_000);
      expect(msg).toContain('500,000');
      expect(msg).toContain('1,000,000');
    });

    it('includes keep working instruction', () => {
      const msg = getBudgetContinuationMessage(30, 30_000, 100_000);
      expect(msg.toLowerCase()).toContain('keep working');
    });

    it('handles 0% case', () => {
      const msg = getBudgetContinuationMessage(0, 0, 100_000);
      expect(msg).toContain('0%');
    });

    it('includes "do not summarize" instruction', () => {
      const msg = getBudgetContinuationMessage(60, 60_000, 100_000);
      expect(msg.toLowerCase()).toContain('do not summarize');
    });
  });
});
