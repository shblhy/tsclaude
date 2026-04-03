import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { TodoItemStateManager, TodoItem, TodoStatus } from './todo_item_state_manager.ts'

describe('TodoItemStateManager', () => {
  it('starts with empty todo list', () => {
    const mgr = new TodoItemStateManager()
    assert.equal(mgr.all().length, 0)
  })

  it('adds a todo item', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'Write tests', status: TodoStatus.PENDING })
    assert.equal(mgr.all().length, 1)
  })

  it('get returns item by id', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'Fix bug', status: TodoStatus.PENDING })
    const item = mgr.get('1')
    assert.equal(item?.text, 'Fix bug')
  })

  it('get returns undefined for unknown id', () => {
    const mgr = new TodoItemStateManager()
    assert.equal(mgr.get('nonexistent'), undefined)
  })

  it('markInProgress transitions PENDING to IN_PROGRESS', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'Task', status: TodoStatus.PENDING })
    mgr.markInProgress('1')
    assert.equal(mgr.get('1')?.status, TodoStatus.IN_PROGRESS)
  })

  it('markDone transitions IN_PROGRESS to DONE', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'Task', status: TodoStatus.IN_PROGRESS })
    mgr.markDone('1')
    assert.equal(mgr.get('1')?.status, TodoStatus.DONE)
  })

  it('markDone transitions PENDING to DONE directly', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'Task', status: TodoStatus.PENDING })
    mgr.markDone('1')
    assert.equal(mgr.get('1')?.status, TodoStatus.DONE)
  })

  it('remove deletes item by id', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'Task', status: TodoStatus.PENDING })
    mgr.remove('1')
    assert.equal(mgr.all().length, 0)
  })

  it('filterByStatus returns only matching items', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'A', status: TodoStatus.PENDING })
    mgr.add({ id: '2', text: 'B', status: TodoStatus.DONE })
    const pending = mgr.filterByStatus(TodoStatus.PENDING)
    assert.equal(pending.length, 1)
    assert.equal(pending[0].id, '1')
  })

  it('pendingCount returns count of PENDING items', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'A', status: TodoStatus.PENDING })
    mgr.add({ id: '2', text: 'B', status: TodoStatus.PENDING })
    mgr.add({ id: '3', text: 'C', status: TodoStatus.DONE })
    assert.equal(mgr.pendingCount(), 2)
  })

  it('doneCount returns count of DONE items', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'A', status: TodoStatus.DONE })
    mgr.add({ id: '2', text: 'B', status: TodoStatus.PENDING })
    assert.equal(mgr.doneCount(), 1)
  })

  it('clear removes all items', () => {
    const mgr = new TodoItemStateManager()
    mgr.add({ id: '1', text: 'A', status: TodoStatus.PENDING })
    mgr.clear()
    assert.equal(mgr.all().length, 0)
  })
})
