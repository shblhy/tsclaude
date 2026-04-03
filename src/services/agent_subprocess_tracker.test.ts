import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgentSubprocessTracker } from './agent_subprocess_tracker.js';

describe('AgentSubprocessTracker', () => {
  describe('register', () => {
    it('registers subprocess with id', () => {
      const t = new AgentSubprocessTracker();
      t.register('agent-1', { pid: 1234, model: 'sonnet' });
      assert.ok(t.isRunning('agent-1'));
    });
  });

  describe('isRunning', () => {
    it('returns false for unknown agent', () => {
      const t = new AgentSubprocessTracker();
      assert.ok(!t.isRunning('unknown'));
    });

    it('returns true after registration', () => {
      const t = new AgentSubprocessTracker();
      t.register('agent-1', { pid: 100 });
      assert.ok(t.isRunning('agent-1'));
    });

    it('returns false after termination', () => {
      const t = new AgentSubprocessTracker();
      t.register('agent-1', { pid: 100 });
      t.terminate('agent-1');
      assert.ok(!t.isRunning('agent-1'));
    });
  });

  describe('getCount', () => {
    it('returns 0 initially', () => {
      const t = new AgentSubprocessTracker();
      assert.equal(t.getCount(), 0);
    });

    it('increments on registration', () => {
      const t = new AgentSubprocessTracker();
      t.register('a1', { pid: 1 });
      t.register('a2', { pid: 2 });
      assert.equal(t.getCount(), 2);
    });

    it('decrements on termination', () => {
      const t = new AgentSubprocessTracker();
      t.register('a1', { pid: 1 });
      t.terminate('a1');
      assert.equal(t.getCount(), 0);
    });
  });

  describe('getInfo', () => {
    it('returns agent info', () => {
      const t = new AgentSubprocessTracker();
      t.register('a1', { pid: 999, model: 'haiku' });
      const info = t.getInfo('a1');
      assert.equal(info?.pid, 999);
      assert.equal(info?.model, 'haiku');
    });

    it('returns null for unknown', () => {
      const t = new AgentSubprocessTracker();
      assert.equal(t.getInfo('unknown'), null);
    });
  });

  describe('listRunning', () => {
    it('returns all running agent ids', () => {
      const t = new AgentSubprocessTracker();
      t.register('a1', { pid: 1 });
      t.register('a2', { pid: 2 });
      const ids = t.listRunning();
      assert.ok(ids.includes('a1'));
      assert.ok(ids.includes('a2'));
    });

    it('excludes terminated agents', () => {
      const t = new AgentSubprocessTracker();
      t.register('a1', { pid: 1 });
      t.terminate('a1');
      assert.ok(!t.listRunning().includes('a1'));
    });
  });

  describe('terminateAll', () => {
    it('marks all as terminated', () => {
      const t = new AgentSubprocessTracker();
      t.register('a1', { pid: 1 });
      t.register('a2', { pid: 2 });
      t.terminateAll();
      assert.equal(t.getCount(), 0);
    });
  });
});
