import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ReactiveStream } from './reactive_stream.ts';

describe('ReactiveStream', () => {
  it('delivers values to subscribers', () => {
    const stream = new ReactiveStream<number>();
    const received: number[] = [];
    stream.subscribe({ next: v => received.push(v) });
    stream.next(1);
    stream.next(2);
    stream.next(3);
    assert.deepEqual(received, [1, 2, 3]);
  });

  it('unsubscribe stops receiving values', () => {
    const stream = new ReactiveStream<number>();
    const received: number[] = [];
    const unsub = stream.subscribe({ next: v => received.push(v) });
    stream.next(1);
    unsub();
    stream.next(2);
    assert.deepEqual(received, [1]);
  });

  it('complete notifies and stops', () => {
    const stream = new ReactiveStream<number>();
    let completed = false;
    stream.subscribe({ next: () => {}, complete: () => { completed = true; } });
    stream.complete();
    assert.equal(completed, true);
    assert.equal(stream.completed, true);
  });

  it('map transforms values', () => {
    const stream = new ReactiveStream<number>();
    const doubled: number[] = [];
    stream.map(v => v * 2).subscribe({ next: v => doubled.push(v) });
    stream.next(1); stream.next(2); stream.next(3);
    assert.deepEqual(doubled, [2, 4, 6]);
  });

  it('filter removes values', () => {
    const stream = new ReactiveStream<number>();
    const evens: number[] = [];
    stream.filter(v => v % 2 === 0).subscribe({ next: v => evens.push(v) });
    [1,2,3,4,5].forEach(n => stream.next(n));
    assert.deepEqual(evens, [2, 4]);
  });

  it('take limits to n values', () => {
    const stream = new ReactiveStream<number>();
    const taken: number[] = [];
    stream.take(3).subscribe({ next: v => taken.push(v) });
    [1,2,3,4,5].forEach(n => stream.next(n));
    assert.deepEqual(taken, [1, 2, 3]);
  });

  it('from emits array values', async () => {
    const received: number[] = [];
    const stream = ReactiveStream.from([10, 20, 30]);
    stream.subscribe({ next: v => received.push(v) });
    await new Promise(r => setTimeout(r, 10));
    assert.deepEqual(received, [10, 20, 30]);
  });
});
