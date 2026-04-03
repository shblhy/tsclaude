import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RemoteTaskTracker } from './remote_task_tracker.ts';

describe('RemoteTaskTracker', () => {
  describe('register', () => {
    it('registers-task', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('task-1', { prompt: 'hello', model: 'sonnet' });
      assert.equal(tracker.isRunning('task-1'), true);
    });
  });

  describe('isRunning', () => {
    it('false-for-unknown', () => {
      const tracker = new RemoteTaskTracker();
      assert.equal(tracker.isRunning('unknown'), false);
    });

    it('true-after-register', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('t1', { prompt: 'x' });
      assert.equal(tracker.isRunning('t1'), true);
    });

    it('false-after-complete', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('t1', { prompt: 'x' });
      tracker.complete('t1');
      assert.equal(tracker.isRunning('t1'), false);
    });
  });

  describe('getCount', () => {
    it('zero-initially', () => {
      const tracker = new RemoteTaskTracker();
      assert.equal(tracker.getCount(), 0);
    });

    it('increments-on-register', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('t1', { prompt: 'a' });
      tracker.register('t2', { prompt: 'b' });
      assert.equal(tracker.getCount(), 2);
    });

    it('decrements-on-complete', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('t1', { prompt: 'a' });
      tracker.complete('t1');
      assert.equal(tracker.getCount(), 0);
    });
  });

  describe('cancel', () => {
    it('marks-task-cancelled', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('t1', { prompt: 'a' });
      tracker.cancel('t1');
      assert.equal(tracker.isCancelled('t1'), true);
      assert.equal(tracker.isRunning('t1'), false);
    });
  });

  describe('getTaskInfo', () => {
    it('returns-registered-info', () => {
      const tracker = new RemoteTaskTracker();
      tracker.register('t1', { prompt: 'test prompt', model: 'sonnet' });
      const info = tracker.getTaskInfo('t1');
      assert.ok(info !== null);
      assert.equal(info?.prompt, 'test prompt');
    });

    it('returns-null-unknown', () => {
      const tracker = new RemoteTaskTracker();
      assert.equal(tracker.getTaskInfo('nope'), null);
    });
  });
});
