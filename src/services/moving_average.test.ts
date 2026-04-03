import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SimpleMovingAverage, ExponentialMovingAverage } from './moving_average.ts';

describe('SimpleMovingAverage', () => {
  it('returns 0 when empty', () => {
    const sma = new SimpleMovingAverage(3);
    assert.equal(sma.get(), 0);
  });

  it('computes average of window', () => {
    const sma = new SimpleMovingAverage(3);
    sma.add(10);
    sma.add(20);
    sma.add(30);
    assert.equal(sma.get(), 20);
  });

  it('slides window correctly', () => {
    const sma = new SimpleMovingAverage(3);
    sma.add(10);
    sma.add(20);
    sma.add(30);
    sma.add(40); // 10 drops out
    assert.equal(sma.get(), 30);
  });

  it('isFull returns true when window is full', () => {
    const sma = new SimpleMovingAverage(2);
    sma.add(1);
    assert.equal(sma.isFull(), false);
    sma.add(2);
    assert.equal(sma.isFull(), true);
  });

  it('reset clears window', () => {
    const sma = new SimpleMovingAverage(3);
    sma.add(10);
    sma.reset();
    assert.equal(sma.get(), 0);
    assert.equal(sma.currentSize(), 0);
  });
});

describe('ExponentialMovingAverage', () => {
  it('initializes with first value', () => {
    const ema = new ExponentialMovingAverage(0.5);
    assert.equal(ema.get(), null);
    ema.add(100);
    assert.equal(ema.get(), 100);
  });

  it('blends subsequent values', () => {
    const ema = new ExponentialMovingAverage(0.5);
    ema.add(100);
    const result = ema.add(50); // 0.5*50 + 0.5*100 = 75
    assert.equal(result, 75);
  });

  it('reset clears state', () => {
    const ema = new ExponentialMovingAverage(0.3);
    ema.add(50);
    ema.reset();
    assert.equal(ema.get(), null);
  });

  it('throws for invalid alpha', () => {
    assert.throws(() => new ExponentialMovingAverage(0));
    assert.throws(() => new ExponentialMovingAverage(1));
  });
});
