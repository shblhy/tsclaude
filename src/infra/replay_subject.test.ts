import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ReplaySubject } from './replay_subject';

describe('ReplaySubject', () => {
  it('should replay all values to new subscribers', () => {
    const subject = new ReplaySubject<number>();

    subject.next(1);
    subject.next(2);
    subject.next(3);

    const values: number[] = [];
    subject.subscribe(v => values.push(v));

    assert.deepStrictEqual(values, [1, 2, 3]);
  });

  it('should respect buffer size', () => {
    const subject = new ReplaySubject<number>(2);

    subject.next(1);
    subject.next(2);
    subject.next(3);

    const values: number[] = [];
    subject.subscribe(v => values.push(v));

    assert.deepStrictEqual(values, [2, 3]);
  });

  it('should emit new values to all subscribers', () => {
    const subject = new ReplaySubject<string>(2);
    const values1: string[] = [];
    const values2: string[] = [];

    subject.next('a');
    subject.subscribe(v => values1.push(v));
    subject.next('b');
    subject.subscribe(v => values2.push(v));
    subject.next('c');

    assert.deepStrictEqual(values1, ['a', 'b', 'c']);
    assert.deepStrictEqual(values2, ['a', 'b', 'c']);
  });

  it('should work with unlimited buffer', () => {
    const subject = new ReplaySubject<number>();

    for (let i = 0; i < 100; i++) {
      subject.next(i);
    }

    const values: number[] = [];
    subject.subscribe(v => values.push(v));

    assert.strictEqual(values.length, 100);
  });
});
