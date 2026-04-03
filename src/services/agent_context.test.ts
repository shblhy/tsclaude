/**
 * 测试：AgentContext - 代理上下文管理
 */

import { describe, it, expect } from 'bun:test';
import { AgentContext, getAgentContext, runWithAgentContext, isSubagentContext } from './agent_context';

describe('AgentContext', () => {
  it('should return undefined when no context is set', () => {
    expect(getAgentContext()).toBeUndefined();
  });

  it('should provide context within runWithAgentContext', () => {
    const ctx: AgentContext = {
      agentId: 'test-agent',
      agentType: 'subagent',
      subagentName: 'TestAgent',
    };

    runWithAgentContext(ctx, () => {
      expect(getAgentContext()).toEqual(ctx);
    });
  });

  it('should isolate contexts in nested calls', () => {
    const ctx1: AgentContext = { agentId: 'agent-1', agentType: 'subagent' };
    const ctx2: AgentContext = { agentId: 'agent-2', agentType: 'subagent' };

    runWithAgentContext(ctx1, () => {
      expect(getAgentContext()?.agentId).toBe('agent-1');

      runWithAgentContext(ctx2, () => {
        expect(getAgentContext()?.agentId).toBe('agent-2');
      });

      expect(getAgentContext()?.agentId).toBe('agent-1');
    });
  });

  it('should identify subagent context correctly', () => {
    const ctx: AgentContext = {
      agentId: 'sub-1',
      agentType: 'subagent',
      subagentName: 'Explorer',
    };

    runWithAgentContext(ctx, () => {
      const current = getAgentContext();
      expect(isSubagentContext(current)).toBe(true);
    });
  });
});
