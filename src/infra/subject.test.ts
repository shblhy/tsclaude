import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Subject } from './subject';

describe('Subject', () => {
  it('should emit values to subscribers', () => {
    const subject = new Subject<number>();
    const values: number[] = [];

    subject.subscribe(v => values.push(v));
    subject.next(1);
    subject.next(2);

    assert.deepStrictEqual(values, [1, 2]);
  });

  it('should support multiple subscribers', () => {
    const subject = new Subject<string>();
    const values1: string[] = [];
    const values2: string[] = [];

    subject.subscribe(v => values1.push(v));
    subject.subscribe(v => values2.push(v));
    subject.next('a');

    assert.deepStrictEqual(values1, ['a']);
    assert.deepStrictEqual(values2, ['a']);
  });

  it('should store current value', () => {
    const subject = new Subject<number>();

    assert.strictEqual(subject.hasValue(), false);
    subject.next(42);
    assert.strictEqual(subject.hasValue(), true);
    assert.strictEqual(subject.getValue(), 42);
  });

  it('should support initial value', () => {
    const subject = new Subject<number>(10);

    assert.strictEqual(subject.hasValue(), true);
    assert.strictEqual(subject.getValue(), 10);
  });

  it('should convert to observable', () => {
    const subject = new Subject<number>();
    const obs = subject.asObservable();
    const values: number[] = [];

    obs.subscribe(v => values.push(v));
    subject.next(1);

    assert.deepStrictEqual(values, [1]);
  });
});
