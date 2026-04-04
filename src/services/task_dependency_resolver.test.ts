import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TaskDependencyResolver } from './task_dependency_resolver.ts';

describe('TaskDependencyResolver', () => {
  it('resolves tasks with no dependencies', () => {
    const resolver = new TaskDependencyResolver();
    resolver.addTask('a');
    resolver.addTask('b');
    const order = resolver.resolve();
    assert.ok(order.includes('a'));
    assert.ok(order.includes('b'));
  });

  it('respects task dependencies', () => {
    const resolver = new TaskDependencyResolver();
    resolver.addTask('a');
    resolver.addTask('b', ['a']);
    resolver.addTask('c', ['b']);
    const order = resolver.resolve();
    assert.ok(order.indexOf('a') < order.indexOf('b'));
    assert.ok(order.indexOf('b') < order.indexOf('c'));
  });

  it('resolves diamond dependency correctly', () => {
    const resolver = new TaskDependencyResolver();
    resolver.addTask('a');
    resolver.addTask('b', ['a']);
    resolver.addTask('c', ['a']);
    resolver.addTask('d', ['b', 'c']);
    const order = resolver.resolve();
    assert.ok(order.indexOf('a') < order.indexOf('b'));
    assert.ok(order.indexOf('a') < order.indexOf('c'));
    assert.ok(order.indexOf('b') < order.indexOf('d'));
    assert.ok(order.indexOf('c') < order.indexOf('d'));
  });

  it('detects circular dependencies', () => {
    const resolver = new TaskDependencyResolver();
    resolver.addTask('a', ['b']);
    resolver.addTask('b', ['a']);
    assert.throws(() => resolver.resolve(), /circular/i);
  });

  it('throws when dependency not registered', () => {
    const resolver = new TaskDependencyResolver();
    resolver.addTask('a', ['missing']);
    assert.throws(() => resolver.resolve(), /missing/i);
  });

  it('getReadyTasks returns tasks with no pending deps', () => {
    const resolver = new TaskDependencyResolver();
    resolver.addTask('a');
    resolver.addTask('b', ['a']);
    resolver.addTask('c');
    const ready = resolver.getReadyTasks();
    assert.ok(ready.includes('a'));
    assert.ok(ready.includes('c'));
    assert.ok(!ready.includes('b'));
  });
});
