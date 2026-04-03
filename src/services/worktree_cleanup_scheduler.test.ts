/**
 * TDD: WorktreeCleanupScheduler - Worktree 清理调度器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WorktreeCleanupScheduler, WorktreeRecord } from './worktree_cleanup_scheduler.js';

describe('WorktreeCleanupScheduler', () => {
  it('registers and lists worktrees', () => {
    const scheduler = new WorktreeCleanupScheduler({ removeWorktree: async () => {} });
    scheduler.register({ id: 'wt1', path: '/tmp/wt1', agentId: 'agent-1', createdAt: Date.now() });
    scheduler.register({ id: 'wt2', path: '/tmp/wt2', agentId: 'agent-2', createdAt: Date.now() });
    assert.equal(scheduler.list().length, 2);
  });

  it('markDone marks worktree for cleanup and returns true', () => {
    const scheduler = new WorktreeCleanupScheduler({ removeWorktree: async () => {} });
    scheduler.register({ id: 'wt1', path: '/tmp/wt1', agentId: 'a1', createdAt: Date.now() });
    const result = scheduler.markDone('wt1');
    assert.equal(result, true);
    const record = scheduler.get('wt1');
    assert.equal(record?.done, true);
  });

  it('markDone returns false for unknown id', () => {
    const scheduler = new WorktreeCleanupScheduler({ removeWorktree: async () => {} });
    assert.equal(scheduler.markDone('unknown'), false);
  });

  it('cleanup removes done worktrees and calls removeWorktree', async () => {
    const removed: string[] = [];
    const scheduler = new WorktreeCleanupScheduler({
      removeWorktree: async (path) => { removed.push(path); },
    });
    scheduler.register({ id: 'wt1', path: '/tmp/wt1', agentId: 'a1', createdAt: Date.now() });
    scheduler.register({ id: 'wt2', path: '/tmp/wt2', agentId: 'a2', createdAt: Date.now() });
    scheduler.markDone('wt1');
    await scheduler.cleanup();
    assert.deepEqual(removed, ['/tmp/wt1']);
    assert.equal(scheduler.list().length, 1);
    assert.equal(scheduler.list()[0].id, 'wt2');
  });

  it('cleanup removes expired worktrees based on maxAgeSec', async () => {
    const removed: string[] = [];
    const scheduler = new WorktreeCleanupScheduler({
      removeWorktree: async (path) => { removed.push(path); },
      maxAgeSec: 1,
    });
    const old = Date.now() - 5000; // 5 seconds ago
    scheduler.register({ id: 'old-wt', path: '/tmp/old', agentId: 'a-old', createdAt: old });
    scheduler.register({ id: 'new-wt', path: '/tmp/new', agentId: 'a-new', createdAt: Date.now() });
    await scheduler.cleanup();
    assert.deepEqual(removed, ['/tmp/old']);
    assert.equal(scheduler.list().length, 1);
  });

  it('cleanupCount tracks total removed worktrees', async () => {
    const scheduler = new WorktreeCleanupScheduler({ removeWorktree: async () => {} });
    scheduler.register({ id: 'a', path: '/a', agentId: 'x', createdAt: Date.now() });
    scheduler.register({ id: 'b', path: '/b', agentId: 'y', createdAt: Date.now() });
    scheduler.markDone('a');
    scheduler.markDone('b');
    await scheduler.cleanup();
    assert.equal(scheduler.cleanupCount, 2);
  });

  it('removeWorktree errors are caught and errorCount incremented', async () => {
    const scheduler = new WorktreeCleanupScheduler({
      removeWorktree: async () => { throw new Error('rm failed'); },
    });
    scheduler.register({ id: 'err', path: '/err', agentId: 'e', createdAt: Date.now() });
    scheduler.markDone('err');
    await scheduler.cleanup();
    assert.equal(scheduler.errorCount, 1);
    // Still removed from list even on error
    assert.equal(scheduler.list().length, 0);
  });
});
