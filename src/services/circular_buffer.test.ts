import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CircularBuffer } from './circular_buffer.ts';

describe('CircularBuffer', () => {
  it('should write and read values in order', () => {
    const buf = new CircularBuffer<number>(3);
    buf.write(1);
    buf.write(2);
    buf.write(3);
    assert.equal(buf.read(), 1);
    assert.equal(buf.read(), 2);
    assert.equal(buf.read(), 3);
  });

  it('should overwrite oldest when full', () => {
    const buf = new CircularBuffer<number>(3);
    buf.write(1);
    buf.write(2);
    buf.write(3);
    buf.write(4);
    assert.equal(buf.read(), 2);
    assert.equal(buf.read(), 3);
    assert.equal(buf.read(), 4);
  });

  it('should report size correctly', () => {
    const buf = new CircularBuffer<string>(5);
    assert.equal(buf.size(), 0);
    buf.write('a');
    buf.write('b');
    assert.equal(buf.size(), 2);
  });

  it('should report isFull correctly', () => {
    const buf = new CircularBuffer<number>(2);
    assert.equal(buf.isFull(), false);
    buf.write(1);
    buf.write(2);
    assert.equal(buf.isFull(), true);
  });

  it('should return undefined when reading empty buffer', () => {
    const buf = new CircularBuffer<number>(3);
    assert.equal(buf.read(), undefined);
  });

  it('should peek without removing', () => {
    const buf = new CircularBuffer<number>(3);
    buf.write(10);
    assert.equal(buf.peek(), 10);
    assert.equal(buf.size(), 1);
  });

  it('toArray returns all elements in order', () => {
    const buf = new CircularBuffer<number>(4);
    buf.write(1);
    buf.write(2);
    buf.write(3);
    assert.deepEqual(buf.toArray(), [1, 2, 3]);
  });
});
