import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BehaviorSubject } from './behavior_subject';

describe('BehaviorSubject', () => {
  it('should require initial value', () => {
    const subject = new BehaviorSubject<number>(0);
    assert.strictEqual(subject.getValue(), 0);
  });

  it('should emit current value to new subscribers', () => {
    const subject = new BehaviorSubject<number>(1);
    const values: number[] = [];

    subject.next(2);
    subject.subscribe(v => values.push(v));

    assert.deepStrictEqual(values, [2]);
  });

  it('should emit updates to all subscribers', () => {
    const subject = new BehaviorSubject<string>('a');
    const values1: string[] = [];
    const values2: string[] = [];

    subject.subscribe(v => values1.push(v));
    subject.next('b');
    subject.subscribe(v => values2.push(v));
    subject.next('c');

    assert.deepStrictEqual(values1, ['a', 'b', 'c']);
    assert.deepStrictEqual(values2, ['b', 'c']);
  });

  it('should always have value', () => {
    const subject = new BehaviorSubject<number>(42);
    assert.strictEqual(subject.hasValue(), true);
  });
});
