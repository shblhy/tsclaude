import { describe, it, expect } from 'vitest';
import { PermissionRuleEvaluator } from './permission_rule_evaluator';

describe('PermissionRuleEvaluator', () => {
  const evaluator = new PermissionRuleEvaluator();

  describe('matchesRule', () => {
    it('matches exact tool name', () => {
      expect(evaluator.matchesRule('Bash', 'Bash')).toBe(true);
    });

    it('does not match different tool', () => {
      expect(evaluator.matchesRule('Read', 'Bash')).toBe(false);
    });

    it('matches Bash with command pattern Bash(rm:*)', () => {
      expect(evaluator.matchesRule('Bash(rm -rf /tmp)', 'Bash(rm:*)')).toBe(true);
    });

    it('does not match Bash(rm:*) for Bash(git status)', () => {
      expect(evaluator.matchesRule('Bash(git status)', 'Bash(rm:*)')).toBe(false);
    });

    it('wildcard * matches any tool', () => {
      expect(evaluator.matchesRule('Read', '*')).toBe(true);
      expect(evaluator.matchesRule('Bash', '*')).toBe(true);
    });
  });

  describe('evaluate', () => {
    it('returns allow when tool matches allow rule', () => {
      const rules = { allow: ['Read', 'Glob'], deny: [] };
      expect(evaluator.evaluate('Read', rules)).toBe('allow');
    });

    it('returns deny when tool matches deny rule', () => {
      const rules = { allow: ['Read'], deny: ['Bash(rm:*)'] };
      expect(evaluator.evaluate('Bash(rm -rf /tmp)', rules)).toBe('deny');
    });

    it('deny takes priority over allow when both match', () => {
      const rules = { allow: ['*'], deny: ['Bash(rm:*)'] };
      expect(evaluator.evaluate('Bash(rm -rf /)', rules)).toBe('deny');
    });

    it('returns undefined when no rule matches', () => {
      const rules = { allow: ['Read'], deny: ['Bash'] };
      expect(evaluator.evaluate('Write', rules)).toBeUndefined();
    });
  });

  describe('isDenied', () => {
    it('returns true for denied tool', () => {
      const rules = { allow: [], deny: ['Bash'] };
      expect(evaluator.isDenied('Bash', rules)).toBe(true);
    });

    it('returns false when not in deny list', () => {
      const rules = { allow: [], deny: ['Bash'] };
      expect(evaluator.isDenied('Read', rules)).toBe(false);
    });
  });

  describe('isAllowed', () => {
    it('returns true when in allow list and not denied', () => {
      const rules = { allow: ['Read'], deny: [] };
      expect(evaluator.isAllowed('Read', rules)).toBe(true);
    });

    it('returns false when in allow but also denied', () => {
      const rules = { allow: ['Read'], deny: ['Read'] };
      expect(evaluator.isAllowed('Read', rules)).toBe(false);
    });
  });
});
