import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Quadtree, Point, Rectangle } from './quadtree.js';

describe('Quadtree', () => {
  const boundary: Rectangle = { x: 0, y: 0, width: 100, height: 100 };

  it('inserts and queries points', () => {
    const qt = new Quadtree(boundary, 4);
    qt.insert({ x: 10, y: 20 });
    qt.insert({ x: 50, y: 60 });
    qt.insert({ x: 80, y: 30 });

    const range: Rectangle = { x: 0, y: 0, width: 60, height: 70 };
    const found = qt.query(range);
    assert.equal(found.length, 2);
  });

  it('returns empty array for empty range', () => {
    const qt = new Quadtree(boundary, 4);
    qt.insert({ x: 80, y: 80 });

    const range: Rectangle = { x: 0, y: 0, width: 10, height: 10 };
    const found = qt.query(range);
    assert.equal(found.length, 0);
  });

  it('handles capacity overflow by subdividing', () => {
    const qt = new Quadtree(boundary, 2);
    for (let i = 0; i < 10; i++) {
      qt.insert({ x: i * 5, y: i * 5 });
    }
    const all: Rectangle = { x: 0, y: 0, width: 100, height: 100 };
    const found = qt.query(all);
    assert.equal(found.length, 10);
  });

  it('size returns total count', () => {
    const qt = new Quadtree(boundary, 4);
    qt.insert({ x: 10, y: 10 });
    qt.insert({ x: 20, y: 20 });
    assert.equal(qt.size(), 2);
  });

  it('clear removes all points', () => {
    const qt = new Quadtree(boundary, 4);
    qt.insert({ x: 10, y: 10 });
    qt.clear();
    assert.equal(qt.size(), 0);
  });
});
