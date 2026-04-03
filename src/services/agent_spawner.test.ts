/**
 * 测试：AgentSpawner - 代理生成器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { AgentSpawner, type AgentConfig } from './agent_spawner';

describe('AgentSpawner', () => {
  let spawner: AgentSpawner;

  beforeEach(() => {
    spawner = new AgentSpawner();
  });

  it('should spawn agent with config', () => {
    const config: AgentConfig = {
      type: 'explorer',
      maxTurns: 10,
      tools: ['read', 'grep'],
    };

    const agentId = spawner.spawn(config);
    expect(agentId).toMatch(/^agent_/);
  });

  it('should track spawned agents', () => {
    const id1 = spawner.spawn({ type: 'explorer', maxTurns: 5 });
    const id2 = spawner.spawn({ type: 'coder', maxTurns: 10 });

    expect(spawner.getAgent(id1)).toBeDefined();
    expect(spawner.getAgent(id2)).toBeDefined();
    expect(spawner.listActive()).toHaveLength(2);
  });

  it('should terminate agent', () => {
    const id = spawner.spawn({ type: 'explorer', maxTurns: 5 });
    expect(spawner.getAgent(id)?.status).toBe('active');

    spawner.terminate(id);
    expect(spawner.getAgent(id)?.status).toBe('terminated');
  });

  it('should inherit tools when specified', () => {
    const config: AgentConfig = {
      type: 'fork',
      maxTurns: 20,
      inheritTools: true,
    };

    const id = spawner.spawn(config);
    const agent = spawner.getAgent(id);
    expect(agent?.config.inheritTools).toBe(true);
  });
});
