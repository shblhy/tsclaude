import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { distance, cross, pointToSegmentDistance, polygonArea, pointInPolygon, convexHull } from './geometric_algorithms.ts';

describe('distance', () => {
  it('computes Euclidean distance', () => {
    assert.equal(distance({x:0,y:0}, {x:3,y:4}), 5);
  });

  it('same point returns 0', () => {
    assert.equal(distance({x:1,y:2}, {x:1,y:2}), 0);
  });
});

describe('cross', () => {
  it('positive for counterclockwise', () => {
    const c = cross({x:0,y:0}, {x:1,y:0}, {x:0,y:1});
    assert.ok(c > 0);
  });

  it('negative for clockwise', () => {
    const c = cross({x:0,y:0}, {x:0,y:1}, {x:1,y:0});
    assert.ok(c < 0);
  });
});

describe('pointToSegmentDistance', () => {
  it('perpendicular distance to segment', () => {
    const d = pointToSegmentDistance({x:0,y:1}, {x:-1,y:0}, {x:1,y:0});
    assert.equal(d, 1);
  });

  it('distance to endpoint when projection outside', () => {
    const d = pointToSegmentDistance({x:5,y:0}, {x:0,y:0}, {x:3,y:0});
    assert.equal(d, 2);
  });
});

describe('polygonArea', () => {
  it('square area = 1', () => {
    const sq = [{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}];
    assert.equal(polygonArea(sq), 1);
  });

  it('triangle area', () => {
    const tri = [{x:0,y:0},{x:4,y:0},{x:0,y:3}];
    assert.equal(polygonArea(tri), 6);
  });
});

describe('pointInPolygon', () => {
  const square = [{x:0,y:0},{x:2,y:0},{x:2,y:2},{x:0,y:2}];
  it('inside returns true', () => assert.equal(pointInPolygon({x:1,y:1}, square), true));
  it('outside returns false', () => assert.equal(pointInPolygon({x:3,y:3}, square), false));
});

describe('convexHull', () => {
  it('returns hull of simple set', () => {
    const pts = [{x:0,y:0},{x:1,y:0},{x:0,y:1},{x:0.5,y:0.5}];
    const hull = convexHull(pts);
    assert.equal(hull.length, 3); // interior point removed
  });
});
