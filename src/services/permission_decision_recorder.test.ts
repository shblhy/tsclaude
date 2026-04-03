/**
 * PermissionDecisionRecorder 单元测试
 * TDD: 先写测试
 *
 * 对应 Claude Code 的 denialTracking.ts
 * 记录权限决策（允许/拒绝），用于审计和策略调整
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  PermissionDecisionRecorder,
  DecisionType,
  type PermissionDecision,
} from './permission_decision_recorder.js';

describe('PermissionDecisionRecorder', () => {
  let recorder: PermissionDecisionRecorder;

  beforeEach(() => {
    recorder = new PermissionDecisionRecorder();
  });

  describe('record', () => {
    it('records an allow decision', () => {
      recorder.record({
        tool: 'Read',
        input: { file_path: '/src/main.ts' },
        decision: DecisionType.Allow,
        source: 'user',
      });
      expect(recorder.getAll()).toHaveLength(1);
    });

    it('records a deny decision', () => {
      recorder.record({
        tool: 'Bash',
        input: { command: 'rm -rf /' },
        decision: DecisionType.Deny,
        source: 'rule',
        ruleMatched: 'Bash(rm:*)',
      });
      const all = recorder.getAll();
      expect(all[0].decision).toBe(DecisionType.Deny);
    });

    it('records timestamp automatically', () => {
      const before = Date.now();
      recorder.record({
        tool: 'Write',
        input: {},
        decision: DecisionType.Allow,
        source: 'user',
      });
      const after = Date.now();
      const decision = recorder.getAll()[0];
      expect(decision.timestamp).toBeGreaterThanOrEqual(before);
      expect(decision.timestamp).toBeLessThanOrEqual(after);
    });
  });

  describe('getDenials', () => {
    it('returns only denial decisions', () => {
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Allow, source: 'user' });
      recorder.record({ tool: 'Bash', input: {}, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Write', input: {}, decision: DecisionType.Deny, source: 'user' });

      const denials = recorder.getDenials();
      expect(denials).toHaveLength(2);
      expect(denials.every(d => d.decision === DecisionType.Deny)).toBe(true);
    });
  });

  describe('getAllows', () => {
    it('returns only allow decisions', () => {
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Allow, source: 'user' });
      recorder.record({ tool: 'Bash', input: {}, decision: DecisionType.Deny, source: 'rule' });

      const allows = recorder.getAllows();
      expect(allows).toHaveLength(1);
      expect(allows[0].tool).toBe('Read');
    });
  });

  describe('getDenialsForTool', () => {
    it('returns denials for specific tool', () => {
      recorder.record({ tool: 'Bash', input: { command: 'rm -rf /' }, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Bash', input: { command: 'ls' }, decision: DecisionType.Allow, source: 'user' });
      recorder.record({ tool: 'Write', input: {}, decision: DecisionType.Deny, source: 'rule' });

      const bashDenials = recorder.getDenialsForTool('Bash');
      expect(bashDenials).toHaveLength(1);
    });
  });

  describe('getMostDeniedTools', () => {
    it('returns tools sorted by denial count', () => {
      recorder.record({ tool: 'Bash', input: {}, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Bash', input: {}, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Write', input: {}, decision: DecisionType.Deny, source: 'user' });
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Deny, source: 'rule' });

      const top = recorder.getMostDeniedTools(2);
      expect(top[0].tool).toBe('Read');
      expect(top[0].count).toBe(3);
      expect(top[1].tool).toBe('Bash');
      expect(top[1].count).toBe(2);
    });
  });

  describe('clear', () => {
    it('removes all recorded decisions', () => {
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Allow, source: 'user' });
      recorder.clear();
      expect(recorder.getAll()).toHaveLength(0);
    });
  });

  describe('getStats', () => {
    it('returns accurate statistics', () => {
      recorder.record({ tool: 'Read', input: {}, decision: DecisionType.Allow, source: 'user' });
      recorder.record({ tool: 'Bash', input: {}, decision: DecisionType.Deny, source: 'rule' });
      recorder.record({ tool: 'Write', input: {}, decision: DecisionType.Allow, source: 'rule' });

      const stats = recorder.getStats();
      expect(stats.total).toBe(3);
      expect(stats.allows).toBe(2);
      expect(stats.denials).toBe(1);
    });
  });

  describe('wasAlwaysAllowed', () => {
    it('returns true when tool was always-allowed', () => {
      recorder.record({
        tool: 'Read',
        input: {},
        decision: DecisionType.Allow,
        source: 'always',
      });
      expect(recorder.hasAlwaysAllowedDecision('Read')).toBe(true);
    });

    it('returns false when tool was only user-allowed', () => {
      recorder.record({
        tool: 'Read',
        input: {},
        decision: DecisionType.Allow,
        source: 'user',
      });
      expect(recorder.hasAlwaysAllowedDecision('Read')).toBe(false);
    });
  });
});
