/**
 * AgentCapabilityMatrix 单元测试
 * TDD: 先写测试
 *
 * 对应 Claude Code 的 5 种内置 Agent 类型的能力声明矩阵：
 * general-purpose, Explore, Plan, statusline-setup, magic-docs
 */
import { describe, it, expect } from 'vitest';
import {
  AgentCapabilityMatrix,
  AgentType,
  ExecutionMode,
  type AgentCapability,
} from './agent_capability_matrix.js';

describe('AgentCapabilityMatrix', () => {
  const matrix = new AgentCapabilityMatrix();

  describe('getCapability', () => {
    it('returns capability for general-purpose agent', () => {
      const cap = matrix.getCapability(AgentType.GeneralPurpose);
      expect(cap).toBeDefined();
      expect(cap!.agentType).toBe(AgentType.GeneralPurpose);
    });

    it('returns capability for Explore agent', () => {
      const cap = matrix.getCapability(AgentType.Explore);
      expect(cap).toBeDefined();
      expect(cap!.agentType).toBe(AgentType.Explore);
    });

    it('returns capability for Plan agent', () => {
      const cap = matrix.getCapability(AgentType.Plan);
      expect(cap).toBeDefined();
    });

    it('returns null for unknown agent type', () => {
      const cap = matrix.getCapability('unknown-type' as AgentType);
      expect(cap).toBeNull();
    });
  });

  describe('general-purpose agent', () => {
    it('supports all execution modes', () => {
      const cap = matrix.getCapability(AgentType.GeneralPurpose)!;
      expect(cap.supportedModes).toContain(ExecutionMode.Foreground);
      expect(cap.supportedModes).toContain(ExecutionMode.Background);
      expect(cap.supportedModes).toContain(ExecutionMode.Teammate);
    });

    it('can use file tools', () => {
      const cap = matrix.getCapability(AgentType.GeneralPurpose)!;
      expect(cap.allowedTools).toContain('Read');
      expect(cap.allowedTools).toContain('Write');
      expect(cap.allowedTools).toContain('Bash');
    });

    it('supports worktree isolation', () => {
      const cap = matrix.getCapability(AgentType.GeneralPurpose)!;
      expect(cap.supportsWorktreeIsolation).toBe(true);
    });

    it('can fork sub-agents', () => {
      const cap = matrix.getCapability(AgentType.GeneralPurpose)!;
      expect(cap.canForkSubAgents).toBe(true);
    });
  });

  describe('Explore agent', () => {
    it('is read-only', () => {
      const cap = matrix.getCapability(AgentType.Explore)!;
      expect(cap.isReadOnly).toBe(true);
    });

    it('cannot use write tools', () => {
      const cap = matrix.getCapability(AgentType.Explore)!;
      expect(cap.allowedTools).not.toContain('Write');
      expect(cap.allowedTools).not.toContain('Edit');
    });

    it('can use read tools', () => {
      const cap = matrix.getCapability(AgentType.Explore)!;
      expect(cap.allowedTools).toContain('Read');
      expect(cap.allowedTools).toContain('Glob');
      expect(cap.allowedTools).toContain('Grep');
    });
  });

  describe('Plan agent', () => {
    it('operates in plan mode', () => {
      const cap = matrix.getCapability(AgentType.Plan)!;
      expect(cap.defaultPermissionMode).toBe('plan');
    });

    it('is read-only', () => {
      const cap = matrix.getCapability(AgentType.Plan)!;
      expect(cap.isReadOnly).toBe(true);
    });
  });

  describe('getAllCapabilities', () => {
    it('returns all 5 built-in agent types', () => {
      const all = matrix.getAllCapabilities();
      expect(all).toHaveLength(5);
    });

    it('includes all expected agent types', () => {
      const all = matrix.getAllCapabilities();
      const types = all.map(c => c.agentType);
      expect(types).toContain(AgentType.GeneralPurpose);
      expect(types).toContain(AgentType.Explore);
      expect(types).toContain(AgentType.Plan);
      expect(types).toContain(AgentType.StatuslineSetup);
      expect(types).toContain(AgentType.MagicDocs);
    });
  });

  describe('isToolAllowed', () => {
    it('allows Read for Explore agent', () => {
      expect(matrix.isToolAllowed(AgentType.Explore, 'Read')).toBe(true);
    });

    it('denies Write for Explore agent', () => {
      expect(matrix.isToolAllowed(AgentType.Explore, 'Write')).toBe(false);
    });

    it('allows all tools for GeneralPurpose', () => {
      expect(matrix.isToolAllowed(AgentType.GeneralPurpose, 'Bash')).toBe(true);
      expect(matrix.isToolAllowed(AgentType.GeneralPurpose, 'Write')).toBe(true);
    });
  });

  describe('canRunInMode', () => {
    it('GeneralPurpose can run in background', () => {
      expect(matrix.canRunInMode(AgentType.GeneralPurpose, ExecutionMode.Background)).toBe(true);
    });

    it('Plan cannot run in background', () => {
      expect(matrix.canRunInMode(AgentType.Plan, ExecutionMode.Background)).toBe(false);
    });
  });
});
