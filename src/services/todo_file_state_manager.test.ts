/**
 * TDD: TodoFileStateManager - TodoWrite 工具状态管理器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TodoFileStateManager, TodoItem, TodoStatus, TodoPriority } from './todo_file_state_manager.js';

describe('TodoFileStateManager', () => {
  it('starts with empty todo list', () => {
    const mgr = new TodoFileStateManager();
    assert.deepEqual(mgr.getAll(), []);
  });

  it('adds a todo item and returns it with generated id', () => {
    const mgr = new TodoFileStateManager();
    const item = mgr.add({ content: 'Fix bug', priority: TodoPriority.High });
    assert.ok(item.id.length > 0);
    assert.equal(item.content, 'Fix bug');
    assert.equal(item.priority, TodoPriority.High);
    assert.equal(item.status, TodoStatus.Pending);
  });

  it('getAll returns all items in insertion order', () => {
    const mgr = new TodoFileStateManager();
    mgr.add({ content: 'A', priority: TodoPriority.Low });
    mgr.add({ content: 'B', priority: TodoPriority.Medium });
    const items = mgr.getAll();
    assert.equal(items.length, 2);
    assert.equal(items[0].content, 'A');
    assert.equal(items[1].content, 'B');
  });

  it('updateStatus changes todo status', () => {
    const mgr = new TodoFileStateManager();
    const item = mgr.add({ content: 'Do task', priority: TodoPriority.Medium });
    mgr.updateStatus(item.id, TodoStatus.InProgress);
    assert.equal(mgr.get(item.id)?.status, TodoStatus.InProgress);
  });

  it('updateStatus returns false for unknown id', () => {
    const mgr = new TodoFileStateManager();
    assert.equal(mgr.updateStatus('nonexistent', TodoStatus.Done), false);
  });

  it('remove deletes todo by id', () => {
    const mgr = new TodoFileStateManager();
    const item = mgr.add({ content: 'Delete me', priority: TodoPriority.Low });
    mgr.remove(item.id);
    assert.equal(mgr.get(item.id), undefined);
    assert.equal(mgr.getAll().length, 0);
  });

  it('replace overwrites entire list atomically', () => {
    const mgr = new TodoFileStateManager();
    mgr.add({ content: 'old', priority: TodoPriority.Low });
    mgr.replace([
      { id: 'x1', content: 'new1', priority: TodoPriority.High, status: TodoStatus.Pending },
      { id: 'x2', content: 'new2', priority: TodoPriority.Medium, status: TodoStatus.Done },
    ]);
    assert.equal(mgr.getAll().length, 2);
    assert.equal(mgr.get('x1')?.content, 'new1');
  });

  it('filterByStatus returns matching items', () => {
    const mgr = new TodoFileStateManager();
    const a = mgr.add({ content: 'A', priority: TodoPriority.High });
    const b = mgr.add({ content: 'B', priority: TodoPriority.Low });
    mgr.updateStatus(a.id, TodoStatus.Done);
    const done = mgr.filterByStatus(TodoStatus.Done);
    assert.equal(done.length, 1);
    assert.equal(done[0].id, a.id);
  });

  it('toMarkdown renders formatted list', () => {
    const mgr = new TodoFileStateManager();
    mgr.add({ content: 'Task A', priority: TodoPriority.High });
    const md = mgr.toMarkdown();
    assert.ok(md.includes('Task A'));
    assert.ok(md.includes('high') || md.includes('High'));
    assert.ok(md.includes('pending') || md.includes('[ ]'));
  });

  it('pendingCount and doneCount are accurate', () => {
    const mgr = new TodoFileStateManager();
    const a = mgr.add({ content: 'a', priority: TodoPriority.Low });
    const b = mgr.add({ content: 'b', priority: TodoPriority.Low });
    mgr.updateStatus(a.id, TodoStatus.Done);
    assert.equal(mgr.pendingCount, 1);
    assert.equal(mgr.doneCount, 1);
  });
});
