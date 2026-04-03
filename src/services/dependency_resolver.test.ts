/**
 * DependencyResolver 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DependencyResolver } from './dependency_resolver.js';

describe('DependencyResolver', () => {
  it('无依赖的包直接返回', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', []);
    const order = resolver.resolve(['A']);
    assert.deepEqual(order, ['A']);
  });

  it('按依赖顺序排列', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', ['B']);
    resolver.register('B', ['C']);
    resolver.register('C', []);
    const order = resolver.resolve(['A']);
    const indexA = order.indexOf('A');
    const indexB = order.indexOf('B');
    const indexC = order.indexOf('C');
    assert.ok(indexC < indexB && indexB < indexA);
  });

  it('多个入口点', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', ['C']);
    resolver.register('B', ['C']);
    resolver.register('C', []);
    const order = resolver.resolve(['A', 'B']);
    assert.ok(order.includes('A'));
    assert.ok(order.includes('B'));
    assert.ok(order.includes('C'));
    // C 必须在 A 和 B 之前
    assert.ok(order.indexOf('C') < order.indexOf('A'));
    assert.ok(order.indexOf('C') < order.indexOf('B'));
  });

  it('共同依赖只出现一次', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', ['C']);
    resolver.register('B', ['C']);
    resolver.register('C', []);
    const order = resolver.resolve(['A', 'B']);
    const count = order.filter(x => x === 'C').length;
    assert.equal(count, 1);
  });

  it('循环依赖时抛出错误', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', ['B']);
    resolver.register('B', ['A']);
    assert.throws(() => resolver.resolve(['A']), /circular/i);
  });

  it('未注册的依赖抛出错误', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', ['B']);
    assert.throws(() => resolver.resolve(['A']), /not registered/i);
  });

  it('hasCycle 检测循环依赖', () => {
    const resolver = new DependencyResolver();
    resolver.register('X', ['Y']);
    resolver.register('Y', ['Z']);
    resolver.register('Z', ['X']);
    assert.equal(resolver.hasCycle(), true);
  });

  it('无循环时 hasCycle 返回 false', () => {
    const resolver = new DependencyResolver();
    resolver.register('A', ['B']);
    resolver.register('B', []);
    assert.equal(resolver.hasCycle(), false);
  });
});
