import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HeavyHitters } from './heavy_hitters.js';

describe('HeavyHitters', () => {
  it('tracks frequent elements', () => {
    const hh = new HeavyHitters(3);
    ['a', 'b', 'a', 'c', 'a', 'b', 'd', 'a'].forEach(x => hh.add(x));
    const freq = hh.estimate('a');
    assert.ok(freq >= 4, `expected freq >= 4, got ${freq}`);
  });

  it('returns top k elements', () => {
    const hh = new HeavyHitters(5);
    for (let i = 0; i < 10; i++) hh.add('x');
    for (let i = 0; i < 5; i++) hh.add('y');
    for (let i = 0; i < 2; i++) hh.add('z');
    const top = hh.topK(2);
    assert.ok(top.some(([k]) => k === 'x'), 'x should be in top 2');
    assert.ok(top.some(([k]) => k === 'y'), 'y should be in top 2');
  });

  it('estimates count within error bound', () => {
    const hh = new HeavyHitters(10);
    for (let i = 0; i < 100; i++) hh.add('frequent');
    for (let i = 0; i < 10; i++) hh.add('rare');
    const freqEst = hh.estimate('frequent');
    assert.ok(freqEst >= 100, `estimate should be >= 100, got ${freqEst}`);
  });

  it('handles empty tracker', () => {
    const hh = new HeavyHitters(5);
    assert.equal(hh.estimate('anything'), 0);
    assert.deepEqual(hh.topK(3), []);
  });

  it('merges two trackers', () => {
    const hh1 = new HeavyHitters(5);
    const hh2 = new HeavyHitters(5);
    for (let i = 0; i < 5; i++) hh1.add('a');
    for (let i = 0; i < 5; i++) hh2.add('a');
    hh1.merge(hh2);
    assert.ok(hh1.estimate('a') >= 10);
  });
});
