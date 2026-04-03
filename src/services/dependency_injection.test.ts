import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DIContainer } from './dependency_injection.ts';

describe('DIContainer', () => {
  it('resolves registered factory', () => {
    const c = new DIContainer();
    c.bind<string>('greeting', () => 'hello');
    assert.equal(c.resolve<string>('greeting'), 'hello');
  });

  it('factory creates new instance each time', () => {
    const c = new DIContainer();
    c.bind('obj', () => ({ id: Math.random() }));
    const a = c.resolve<{id: number}>('obj');
    const b = c.resolve<{id: number}>('obj');
    assert.notEqual(a.id, b.id);
  });

  it('singleton returns same instance', () => {
    const c = new DIContainer();
    c.singleton('obj', () => ({ id: Math.random() }));
    const a = c.resolve<{id: number}>('obj');
    const b = c.resolve<{id: number}>('obj');
    assert.equal(a.id, b.id);
  });

  it('instance always returns same value', () => {
    const c = new DIContainer();
    const val = { x: 42 };
    c.instance('val', val);
    assert.strictEqual(c.resolve('val'), val);
  });

  it('throws for unregistered token', () => {
    const c = new DIContainer();
    assert.throws(() => c.resolve('unknown'), /No binding/);
  });

  it('detects circular dependency', () => {
    const c = new DIContainer();
    c.bind('a', (container) => container.resolve('b'));
    c.bind('b', (container) => container.resolve('a'));
    assert.throws(() => c.resolve('a'), /Circular dependency/);
  });

  it('has returns true for registered token', () => {
    const c = new DIContainer();
    c.bind('x', () => 1);
    assert.equal(c.has('x'), true);
    assert.equal(c.has('y'), false);
  });

  it('child container inherits parent bindings', () => {
    const parent = new DIContainer();
    parent.bind('svc', () => 'from-parent');
    const child = parent.createChild();
    assert.equal(child.resolve('svc'), 'from-parent');
  });
});
