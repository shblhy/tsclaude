/**
 * TDD: WorktreeIsolationManager - 为 Agent 提供独立 Git Worktree 隔离
 *
 * 测试覆盖：
 * 1. 为 agent 分配唯一 worktree 路径
 * 2. 记录活跃 worktree 列表
 * 3. 生成唯一 branch 名（带 agent ID 前缀）
 * 4. 释放 worktree 时从活跃列表移除
 * 5. 获取 agent 的 worktree 路径
 * 6. 检测是否已有 worktree 给定 agent
 * 7. getOrCreate 幂等性（同 agent ID 返回同路径）
 * 8. 清理所有 worktree（关闭时）
 * 9. worktree 路径格式验证
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as path from 'node:path';
import {
  WorktreeIsolationManager,
  WorktreeInfo,
  WorktreeIsolationManagerOptions,
} from './worktree_isolation_manager.js';

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────

describe('WorktreeIsolationManager', () => {
  it('allocates worktree path for new agent', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp/worktrees', repoRoot: '/project' });
    const info = mgr.allocate('agent-1');
    assert.ok(info.worktreePath.startsWith('/tmp/worktrees/'));
    assert.ok(info.worktreePath.includes('agent-1'));
  });

  it('generates unique branch name with agent prefix', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp/worktrees', repoRoot: '/project' });
    const info = mgr.allocate('my-agent');
    assert.ok(info.branchName.includes('my-agent'));
  });

  it('tracks active worktrees', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    mgr.allocate('agent-a');
    mgr.allocate('agent-b');
    const active = mgr.listActive();
    assert.equal(active.length, 2);
  });

  it('release removes from active list', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    mgr.allocate('agent-x');
    mgr.release('agent-x');
    assert.equal(mgr.listActive().length, 0);
  });

  it('get returns null for unknown agent', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    assert.equal(mgr.get('unknown'), null);
  });

  it('get returns info for allocated agent', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    mgr.allocate('agent-z');
    const info = mgr.get('agent-z');
    assert.ok(info !== null);
    assert.ok(info.agentId === 'agent-z');
  });

  it('hasWorktree returns true/false correctly', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    assert.equal(mgr.hasWorktree('new-agent'), false);
    mgr.allocate('new-agent');
    assert.equal(mgr.hasWorktree('new-agent'), true);
  });

  it('getOrCreate is idempotent', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    const first = mgr.getOrCreate('stable-agent');
    const second = mgr.getOrCreate('stable-agent');
    assert.equal(first.worktreePath, second.worktreePath);
    assert.equal(first.branchName, second.branchName);
  });

  it('releaseAll clears all active worktrees', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    mgr.allocate('a1');
    mgr.allocate('a2');
    mgr.allocate('a3');
    mgr.releaseAll();
    assert.equal(mgr.listActive().length, 0);
  });

  it('worktree path is under baseDir', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/my/base', repoRoot: '/project' });
    const info = mgr.allocate('test-agent');
    assert.ok(info.worktreePath.startsWith('/my/base/'));
  });

  it('two different agents get different paths', () => {
    const mgr = new WorktreeIsolationManager({ baseDir: '/tmp', repoRoot: '/project' });
    const a = mgr.allocate('agent-alpha');
    const b = mgr.allocate('agent-beta');
    assert.notEqual(a.worktreePath, b.worktreePath);
    assert.notEqual(a.branchName, b.branchName);
  });
});
