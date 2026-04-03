/**
 * TDD 测试：AgentTeamCoordinator
 *
 * 对应 Claude Code 的 Swarm 多团队协作机制
 * 管理 Agent 团队注册、任务分配和结果汇总
 */
import { describe, it, expect } from 'vitest';
import {
  AgentTeamCoordinator,
  AgentStatus,
  type AgentRegistration,
} from './agent_team_coordinator.js';

describe('AgentTeamCoordinator', () => {
  // ── registerAgent ─────────────────────────────────────────────────────────

  it('registerAgent adds agent and returns id', () => {
    const coord = new AgentTeamCoordinator();
    const id = coord.registerAgent({ name: 'agent-1', teamName: 'backend' });
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('agentCount increments on register', () => {
    const coord = new AgentTeamCoordinator();
    coord.registerAgent({ name: 'a', teamName: 't1' });
    coord.registerAgent({ name: 'b', teamName: 't1' });
    expect(coord.agentCount).toBe(2);
  });

  it('getAgent returns registered agent', () => {
    const coord = new AgentTeamCoordinator();
    const id = coord.registerAgent({ name: 'worker', teamName: 'frontend' });
    const agent = coord.getAgent(id);
    expect(agent).not.toBeNull();
    expect(agent!.name).toBe('worker');
    expect(agent!.teamName).toBe('frontend');
  });

  it('getAgent returns null for unknown id', () => {
    const coord = new AgentTeamCoordinator();
    expect(coord.getAgent('nonexistent')).toBeNull();
  });

  // ── status management ─────────────────────────────────────────────────────

  it('registered agent starts with IDLE status', () => {
    const coord = new AgentTeamCoordinator();
    const id = coord.registerAgent({ name: 'a', teamName: 't' });
    expect(coord.getStatus(id)).toBe(AgentStatus.IDLE);
  });

  it('setStatus updates agent status', () => {
    const coord = new AgentTeamCoordinator();
    const id = coord.registerAgent({ name: 'a', teamName: 't' });
    coord.setStatus(id, AgentStatus.RUNNING);
    expect(coord.getStatus(id)).toBe(AgentStatus.RUNNING);
  });

  it('markDone sets status to DONE', () => {
    const coord = new AgentTeamCoordinator();
    const id = coord.registerAgent({ name: 'a', teamName: 't' });
    coord.markDone(id);
    expect(coord.getStatus(id)).toBe(AgentStatus.DONE);
  });

  it('markFailed sets status to FAILED', () => {
    const coord = new AgentTeamCoordinator();
    const id = coord.registerAgent({ name: 'a', teamName: 't' });
    coord.markFailed(id, 'timeout');
    expect(coord.getStatus(id)).toBe(AgentStatus.FAILED);
  });

  // ── team queries ──────────────────────────────────────────────────────────

  it('agentsByTeam returns agents in specific team', () => {
    const coord = new AgentTeamCoordinator();
    coord.registerAgent({ name: 'a', teamName: 'backend' });
    coord.registerAgent({ name: 'b', teamName: 'backend' });
    coord.registerAgent({ name: 'c', teamName: 'frontend' });
    const backend = coord.agentsByTeam('backend');
    expect(backend).toHaveLength(2);
    expect(backend.every((a) => a.teamName === 'backend')).toBe(true);
  });

  it('agentsByTeam returns empty array for unknown team', () => {
    const coord = new AgentTeamCoordinator();
    expect(coord.agentsByTeam('unknown')).toHaveLength(0);
  });

  it('teamNames returns unique team names', () => {
    const coord = new AgentTeamCoordinator();
    coord.registerAgent({ name: 'a', teamName: 'backend' });
    coord.registerAgent({ name: 'b', teamName: 'backend' });
    coord.registerAgent({ name: 'c', teamName: 'frontend' });
    const names = coord.teamNames;
    expect(new Set(names).size).toBe(names.length); // unique
    expect(names).toContain('backend');
    expect(names).toContain('frontend');
  });

  // ── allDone / summary ─────────────────────────────────────────────────────

  it('allDone returns false when some agents running', () => {
    const coord = new AgentTeamCoordinator();
    const id1 = coord.registerAgent({ name: 'a', teamName: 't' });
    coord.registerAgent({ name: 'b', teamName: 't' });
    coord.markDone(id1);
    expect(coord.allDone).toBe(false);
  });

  it('allDone returns true when all agents done or failed', () => {
    const coord = new AgentTeamCoordinator();
    const id1 = coord.registerAgent({ name: 'a', teamName: 't' });
    const id2 = coord.registerAgent({ name: 'b', teamName: 't' });
    coord.markDone(id1);
    coord.markFailed(id2, 'err');
    expect(coord.allDone).toBe(true);
  });

  it('summary returns counts by status', () => {
    const coord = new AgentTeamCoordinator();
    const id1 = coord.registerAgent({ name: 'a', teamName: 't' });
    const id2 = coord.registerAgent({ name: 'b', teamName: 't' });
    coord.registerAgent({ name: 'c', teamName: 't' });
    coord.markDone(id1);
    coord.markFailed(id2, 'err');
    const sum = coord.summary();
    expect(sum.total).toBe(3);
    expect(sum.done).toBe(1);
    expect(sum.failed).toBe(1);
    expect(sum.idle).toBe(1);
  });
});
