import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Observable } from './observable';

describe('Observable', () => {
  it('should emit values to subscribers', () => {
    const observable = new Observable<number>();
    const values: number[] = [];

    observable.subscribe(value => values.push(value));
    observable.next(1);
    observable.next(2);
    observable.next(3);

    assert.deepStrictEqual(values, [1, 2, 3]);
  });

  it('should support multiple subscribers', () => {
    const observable = new Observable<string>();
    const values1: string[] = [];
    const values2: string[] = [];

    observable.subscribe(value => values1.push(value));
    observable.subscribe(value => values2.push(value));
    observable.next('hello');

    assert.deepStrictEqual(values1, ['hello']);
    assert.deepStrictEqual(values2, ['hello']);
  });

  it('should handle errors', () => {
    const observable = new Observable<number>();
    let errorReceived: Error | null = null;

    observable.subscribe(
      undefined,
      error => { errorReceived = error; }
    );

    const testError = new Error('test error');
    observable.error(testError);

    assert.strictEqual(errorReceived, testError);
  });

  it('should handle completion', () => {
    const observable = new Observable<number>();
    let completed = false;

    observable.subscribe(
      undefined,
      undefined,
      () => { completed = true; }
    );

    observable.complete();
    assert.strictEqual(completed, true);
  });

  it('should unsubscribe', () => {
    const observable = new Observable<number>();
    const values: number[] = [];

    const subscription = observable.subscribe(value => values.push(value));
    observable.next(1);
    subscription.unsubscribe();
    observable.next(2);

    assert.deepStrictEqual(values, [1]);
  });

  it('should map values', () => {
    const observable = new Observable<number>();
    const mapped = observable.map(x => x * 2);
    const values: number[] = [];

    mapped.subscribe(value => values.push(value));
    observable.next(1);
    observable.next(2);
    observable.next(3);

    assert.deepStrictEqual(values, [2, 4, 6]);
  });

  it('should filter values', () => {
    const observable = new Observable<number>();
    const filtered = observable.filter(x => x % 2 === 0);
    const values: number[] = [];

    filtered.subscribe(value => values.push(value));
    observable.next(1);
    observable.next(2);
    observable.next(3);
    observable.next(4);

    assert.deepStrictEqual(values, [2, 4]);
  });
});
