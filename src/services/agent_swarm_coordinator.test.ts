/**
 * TDD: AgentSwarmCoordinator - Agent Swarm 协调器
 *
 * 对应 Claude Code 的多 Agent 协调机制
 *
 * 核心能力：
 * - 注册/注销 agent
 * - 分配任务给 agent（按能力/负载）
 * - 跟踪 agent 状态（idle/busy/error）
 * - 收集 agent 执行结果
 * - 并发限制
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AgentSwarmCoordinator,
  type AgentDef,
  type AgentTask,
} from './agent_swarm_coordinator.js';

describe('AgentSwarmCoordinator', () => {
  function makeCoordinator(maxConcurrent = 3) {
    return new AgentSwarmCoordinator({ maxConcurrent });
  }

  function makeAgent(id: string, capabilities: string[] = []): AgentDef {
    return {
      id,
      capabilities,
      execute: async (task: AgentTask) => `result:${task.id}:${id}`,
    };
  }

  it('should register an agent', () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1', ['bash', 'search']));
    assert.ok(coord.getAgent('a1'));
  });

  it('should unregister an agent', () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1'));
    coord.unregister('a1');
    assert.equal(coord.getAgent('a1'), null);
  });

  it('should report agent as idle initially', () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1'));
    assert.equal(coord.getStatus('a1'), 'idle');
  });

  it('should list all registered agents', () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1'));
    coord.register(makeAgent('a2'));
    assert.equal(coord.listAgents().length, 2);
  });

  it('should assign task to idle agent and get result', async () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1'));
    const task: AgentTask = { id: 'task1', payload: 'do something' };
    const result = await coord.assign('a1', task);
    assert.equal(result, 'result:task1:a1');
  });

  it('should find agents by capability', () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1', ['bash']));
    coord.register(makeAgent('a2', ['search']));
    coord.register(makeAgent('a3', ['bash', 'search']));
    const bashAgents = coord.findByCapability('bash');
    assert.equal(bashAgents.length, 2);
    assert.ok(bashAgents.map(a => a.id).includes('a1'));
    assert.ok(bashAgents.map(a => a.id).includes('a3'));
  });

  it('should track running task count per agent', async () => {
    const coord = makeCoordinator();
    let resolveFn: ((v: string) => void) | null = null;
    const slowAgent: AgentDef = {
      id: 'slow',
      capabilities: [],
      execute: () =>
        new Promise<string>(resolve => {
          resolveFn = resolve;
        }),
    };
    coord.register(slowAgent);
    const task: AgentTask = { id: 't1', payload: '' };
    const promise = coord.assign('slow', task);
    assert.equal(coord.getStatus('slow'), 'busy');
    resolveFn!('done');
    await promise;
    assert.equal(coord.getStatus('slow'), 'idle');
  });

  it('should reject assignment to unknown agent', async () => {
    const coord = makeCoordinator();
    await assert.rejects(
      () => coord.assign('ghost', { id: 't1', payload: '' }),
      /not found/i,
    );
  });

  it('should count active agents', () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1'));
    coord.register(makeAgent('a2'));
    assert.equal(coord.activeCount(), 0);
  });

  it('should dispatch to least-busy agent with capability', async () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1', ['search']));
    coord.register(makeAgent('a2', ['search']));
    const task: AgentTask = { id: 't1', payload: 'search query' };
    const result = await coord.dispatch('search', task);
    assert.ok(result.startsWith('result:t1:'));
  });

  it('should throw if no capable agent available', async () => {
    const coord = makeCoordinator();
    coord.register(makeAgent('a1', ['bash']));
    await assert.rejects(
      () => coord.dispatch('search', { id: 't1', payload: '' }),
      /no.*agent/i,
    );
  });
});
