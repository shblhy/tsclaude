/**
 * TDD 测试：AgentWorktreeProvisioner
 *
 * 对应 Claude Code 的 isolation: "worktree" 机制：
 * 为每个 Agent 子进程创建独立的 Git worktree，
 * 实现文件系统级别的隔离，防止多 Agent 并发写入冲突。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AgentWorktreeProvisioner,
  type WorktreeRecord,
} from './agent_worktree_provisioner.js';

describe('AgentWorktreeProvisioner', () => {
  // ── provision ─────────────────────────────────────────────────────────────────

  it('provision returns a WorktreeRecord with path and branchName', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    const record = prov.provision('agent-001');
    assert.ok(typeof record.path === 'string' && record.path.length > 0);
    assert.ok(typeof record.branchName === 'string' && record.branchName.length > 0);
  });

  it('path includes agentId to ensure uniqueness', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    const record = prov.provision('my-agent');
    assert.ok(record.path.includes('my-agent'));
  });

  it('branchName includes agentId', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    const record = prov.provision('my-agent');
    assert.ok(record.branchName.includes('my-agent'));
  });

  it('two provisions for different agents produce distinct paths', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    const r1 = prov.provision('agent-a');
    const r2 = prov.provision('agent-b');
    assert.notEqual(r1.path, r2.path);
  });

  it('two provisions for same agentId produce distinct paths (timestamp-based)', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    const r1 = prov.provision('agent-x');
    const r2 = prov.provision('agent-x');
    assert.notEqual(r1.path, r2.path);
  });

  // ── list ──────────────────────────────────────────────────────────────────────

  it('list returns all provisioned worktrees', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    prov.provision('a1');
    prov.provision('a2');
    assert.equal(prov.list().length, 2);
  });

  it('list is empty before any provision', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    assert.deepEqual(prov.list(), []);
  });

  // ── release ───────────────────────────────────────────────────────────────────

  it('release removes worktree from list', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    const record = prov.provision('agent-z');
    prov.release(record.path);
    assert.ok(!prov.list().some(r => r.path === record.path));
  });

  it('release is no-op for unknown path', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    assert.doesNotThrow(() => prov.release('/nonexistent/path'));
  });

  // ── getByAgentId ──────────────────────────────────────────────────────────────

  it('getByAgentId returns all worktrees for that agent', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    prov.provision('agt-1');
    prov.provision('agt-1');
    prov.provision('agt-2');
    const forAgt1 = prov.getByAgentId('agt-1');
    assert.equal(forAgt1.length, 2);
  });

  it('getByAgentId returns empty for unknown agentId', () => {
    const prov = new AgentWorktreeProvisioner({ basePath: '/tmp/test-worktrees' });
    assert.deepEqual(prov.getByAgentId('unknown'), []);
  });
});
