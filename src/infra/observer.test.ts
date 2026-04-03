import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Observer } from './observer.js';

describe('Observer', () => {
  it('should notify subscribers', () => {
    const observer = new Observer<string>();
    let received = '';

    observer.subscribe((data) => {
      received = data;
    });

    observer.notify('test');
    assert.strictEqual(received, 'test');
  });

  it('should notify all subscribers', () => {
    const observer = new Observer<number>();
    const results: number[] = [];

    observer.subscribe((n) => results.push(n * 2));
    observer.subscribe((n) => results.push(n * 3));

    observer.notify(5);

    assert.strictEqual(results.length, 2);
    assert.ok(results.includes(10));
    assert.ok(results.includes(15));
  });

  it('should unsubscribe', () => {
    const observer = new Observer<string>();
    let count = 0;

    const unsubscribe = observer.subscribe(() => {
      count++;
    });

    observer.notify('test1');
    unsubscribe();
    observer.notify('test2');

    assert.strictEqual(count, 1);
  });

  it('should handle no subscribers', () => {
    const observer = new Observer<string>();
    observer.notify('test');
  });

  it('should handle multiple notifications', () => {
    const observer = new Observer<number>();
    let sum = 0;

    observer.subscribe((n) => {
      sum += n;
    });

    observer.notify(1);
    observer.notify(2);
    observer.notify(3);

    assert.strictEqual(sum, 6);
  });
});
