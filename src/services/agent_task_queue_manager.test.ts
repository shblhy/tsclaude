/**
 * TDD: AgentTaskQueueManager - Agent 任务队列管理器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgentTaskQueueManager, AgentTask, TaskStatus } from './agent_task_queue_manager.js';

describe('AgentTaskQueueManager', () => {
  it('enqueues tasks and returns task id', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    const id = mgr.enqueue({ prompt: 'do something', agentType: 'general-purpose' });
    assert.ok(typeof id === 'string');
    assert.ok(id.length > 0);
  });

  it('newly enqueued task has pending status', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    const id = mgr.enqueue({ prompt: 'task1', agentType: 'general-purpose' });
    assert.equal(mgr.getStatus(id), TaskStatus.Pending);
  });

  it('dequeue returns oldest pending task', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 5 });
    const id1 = mgr.enqueue({ prompt: 'first', agentType: 'general-purpose' });
    mgr.enqueue({ prompt: 'second', agentType: 'general-purpose' });
    const task = mgr.dequeue();
    assert.equal(task?.id, id1);
  });

  it('dequeue returns null when queue is empty', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    assert.equal(mgr.dequeue(), null);
  });

  it('markRunning transitions task to running status', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    const id = mgr.enqueue({ prompt: 'run me', agentType: 'general-purpose' });
    mgr.dequeue();
    mgr.markRunning(id);
    assert.equal(mgr.getStatus(id), TaskStatus.Running);
  });

  it('markDone transitions running task to done', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    const id = mgr.enqueue({ prompt: 'finish', agentType: 'general-purpose' });
    mgr.dequeue();
    mgr.markRunning(id);
    mgr.markDone(id, 'result text');
    assert.equal(mgr.getStatus(id), TaskStatus.Done);
    const task = mgr.get(id);
    assert.equal(task?.result, 'result text');
  });

  it('markFailed transitions task to failed with error', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    const id = mgr.enqueue({ prompt: 'fail', agentType: 'general-purpose' });
    mgr.dequeue();
    mgr.markRunning(id);
    mgr.markFailed(id, 'something broke');
    assert.equal(mgr.getStatus(id), TaskStatus.Failed);
    const task = mgr.get(id);
    assert.equal(task?.error, 'something broke');
  });

  it('runningCount tracks active tasks', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 5 });
    const id1 = mgr.enqueue({ prompt: 'a', agentType: 'general-purpose' });
    const id2 = mgr.enqueue({ prompt: 'b', agentType: 'general-purpose' });
    mgr.dequeue(); mgr.markRunning(id1);
    mgr.dequeue(); mgr.markRunning(id2);
    assert.equal(mgr.runningCount, 2);
    mgr.markDone(id1, '');
    assert.equal(mgr.runningCount, 1);
  });

  it('pendingCount reflects queue depth', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 2 });
    mgr.enqueue({ prompt: 'a', agentType: 'general-purpose' });
    mgr.enqueue({ prompt: 'b', agentType: 'general-purpose' });
    mgr.enqueue({ prompt: 'c', agentType: 'general-purpose' });
    assert.equal(mgr.pendingCount, 3);
    mgr.dequeue();
    assert.equal(mgr.pendingCount, 2);
  });

  it('canDequeue is false when at maxConcurrent', () => {
    const mgr = new AgentTaskQueueManager({ maxConcurrent: 1 });
    const id = mgr.enqueue({ prompt: 'a', agentType: 'general-purpose' });
    mgr.dequeue(); mgr.markRunning(id);
    mgr.enqueue({ prompt: 'b', agentType: 'general-purpose' });
    assert.equal(mgr.canDequeue(), false);
  });
});
