import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Singleton } from './singleton';

class Counter {
  private count = 0;
  increment(): number {
    return ++this.count;
  }
  getCount(): number {
    return this.count;
  }
}

describe('Singleton', () => {
  it('should return same instance', () => {
    const singleton = new Singleton(() => new Counter());

    const instance1 = singleton.getInstance();
    const instance2 = singleton.getInstance();

    assert.strictEqual(instance1, instance2);
  });

  it('should create instance only once', () => {
    let creationCount = 0;
    const singleton = new Singleton(() => {
      creationCount++;
      return new Counter();
    });

    singleton.getInstance();
    singleton.getInstance();
    singleton.getInstance();

    assert.strictEqual(creationCount, 1);
  });

  it('should maintain state across calls', () => {
    const singleton = new Singleton(() => new Counter());

    const instance1 = singleton.getInstance();
    instance1.increment();
    instance1.increment();

    const instance2 = singleton.getInstance();
    assert.strictEqual(instance2.getCount(), 2);
  });

  it('should reset instance', () => {
    const singleton = new Singleton(() => new Counter());

    const instance1 = singleton.getInstance();
    instance1.increment();

    singleton.reset();

    const instance2 = singleton.getInstance();
    assert.notStrictEqual(instance1, instance2);
    assert.strictEqual(instance2.getCount(), 0);
  });

  it('should work with simple types', () => {
    const singleton = new Singleton(() => ({ value: 42 }));

    const instance1 = singleton.getInstance();
    const instance2 = singleton.getInstance();

    assert.strictEqual(instance1, instance2);
    assert.strictEqual(instance1.value, 42);
  });

  it('should support lazy initialization', () => {
    let initialized = false;
    const singleton = new Singleton(() => {
      initialized = true;
      return new Counter();
    });

    assert.strictEqual(initialized, false);

    singleton.getInstance();
    assert.strictEqual(initialized, true);
  });
});
