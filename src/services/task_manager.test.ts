import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TaskManager, type TaskState } from './task_manager.js';

describe('TaskManager', () => {
  it('should create task with unique ID', () => {
    const manager = new TaskManager();
    const id = manager.create('shell', 'test command');

    assert.ok(id.startsWith('s_'));
    const task = manager.get(id);
    assert.ok(task);
    assert.strictEqual(task.type, 'shell');
    assert.strictEqual(task.status, 'pending');
  });

  it('should update task status', () => {
    const manager = new TaskManager();
    const id = manager.create('agent', 'test agent');

    manager.updateStatus(id, 'running');
    assert.strictEqual(manager.get(id)?.status, 'running');

    manager.updateStatus(id, 'completed');
    assert.strictEqual(manager.get(id)?.status, 'completed');
  });

  it('should list tasks by status', () => {
    const manager = new TaskManager();
    const id1 = manager.create('shell', 'cmd1');
    const id2 = manager.create('agent', 'agent1');

    manager.updateStatus(id1, 'running');

    const running = manager.listByStatus('running');
    assert.strictEqual(running.length, 1);
    assert.strictEqual(running[0].id, id1);

    const pending = manager.listByStatus('pending');
    assert.strictEqual(pending.length, 1);
    assert.strictEqual(pending[0].id, id2);
  });

  it('should remove completed tasks', () => {
    const manager = new TaskManager();
    const id = manager.create('shell', 'test');

    manager.updateStatus(id, 'completed');
    manager.remove(id);

    assert.strictEqual(manager.get(id), undefined);
  });
});
