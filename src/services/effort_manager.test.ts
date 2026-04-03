import { describe, it, expect } from 'vitest';
import {
  EffortManager,
  isEffortLevel,
  parseEffortLevel,
  getEffortBudget,
  getEffortDescription,
  EFFORT_LEVELS,
} from './effort_manager';

describe('EffortManager', () => {
  describe('isEffortLevel', () => {
    it('valid-levels', () => {
      for (const level of EFFORT_LEVELS) {
        expect(isEffortLevel(level)).toBe(true);
      }
    });
    it('invalid-level', () => {
      expect(isEffortLevel('ultra')).toBe(false);
      expect(isEffortLevel('')).toBe(false);
    });
  });

  describe('parseEffortLevel', () => {
    it('valid-lowercase', () => {
      expect(parseEffortLevel('low')).toBe('low');
      expect(parseEffortLevel('max')).toBe('max');
    });
    it('case-insensitive', () => {
      expect(parseEffortLevel('LOW')).toBe('low');
      expect(parseEffortLevel('High')).toBe('high');
    });
    it('whitespace-trimmed', () => {
      expect(parseEffortLevel('  medium  ')).toBe('medium');
    });
    it('invalid-returns-undefined', () => {
      expect(parseEffortLevel('unknown')).toBeUndefined();
    });
  });

  describe('getEffortBudget', () => {
    it('low-budget', () => {
      expect(getEffortBudget('low')).toBe(1024);
    });
    it('max-budget', () => {
      expect(getEffortBudget('max')).toBe(32768);
    });
    it('ascending-order', () => {
      expect(getEffortBudget('low')).toBeLessThan(getEffortBudget('medium'));
      expect(getEffortBudget('medium')).toBeLessThan(getEffortBudget('high'));
      expect(getEffortBudget('high')).toBeLessThan(getEffortBudget('max'));
    });
  });

  describe('getEffortDescription', () => {
    it('returns-string', () => {
      for (const level of EFFORT_LEVELS) {
        expect(typeof getEffortDescription(level)).toBe('string');
        expect(getEffortDescription(level).length).toBeGreaterThan(0);
      }
    });
  });

  describe('EffortManager class', () => {
    it('initially-undefined', () => {
      const m = new EffortManager();
      expect(m.getCurrentLevel()).toBeUndefined();
    });
    it('setLevel', () => {
      const m = new EffortManager();
      m.setLevel('high');
      expect(m.getCurrentLevel()).toBe('high');
    });
    it('reset-clears', () => {
      const m = new EffortManager();
      m.setLevel('max');
      m.reset();
      expect(m.getCurrentLevel()).toBeUndefined();
    });
    it('getThinkingConfig-undefined-when-no-level', () => {
      const m = new EffortManager();
      expect(m.getThinkingConfig()).toBeUndefined();
    });
    it('getThinkingConfig-returns-enabled-type', () => {
      const m = new EffortManager();
      m.setLevel('low');
      const config = m.getThinkingConfig();
      expect(config).not.toBeUndefined();
      expect(config!.type).toBe('enabled');
      expect(config!.budget_tokens).toBe(1024);
    });
    it('formatStatus-no-level', () => {
      const m = new EffortManager();
      expect(m.formatStatus()).toContain('默认');
    });
    it('formatStatus-with-level', () => {
      const m = new EffortManager();
      m.setLevel('medium');
      const status = m.formatStatus();
      expect(status).toContain('medium');
      expect(status).toContain('4096');
    });
  });
});
