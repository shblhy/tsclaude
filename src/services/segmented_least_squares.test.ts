import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { segmentedLeastSquares, linearRegression } from './segmented_least_squares.js';

describe('SegmentedLeastSquares', () => {
  it('fits single segment when penalty is high', () => {
    const points = [[1,1],[2,2],[3,3],[4,4]] as [number,number][];
    const { segments } = segmentedLeastSquares(points, 1000);
    assert.equal(segments.length, 1);
    assert.equal(segments[0].start, 0);
    assert.equal(segments[0].end, 3);
  });

  it('splits into two segments for piecewise data', () => {
    // First 4 points on y=x, next 4 points on y=10
    const points: [number,number][] = [
      [1,1],[2,2],[3,3],[4,4],
      [5,10],[6,10],[7,10],[8,10]
    ];
    const { segments } = segmentedLeastSquares(points, 1);
    assert.ok(segments.length >= 2);
  });

  it('computes linear regression correctly', () => {
    const points: [number,number][] = [[0,0],[1,2],[2,4],[3,6]];
    const { slope, intercept, error } = linearRegression(points);
    assert.ok(Math.abs(slope - 2) < 1e-9);
    assert.ok(Math.abs(intercept) < 1e-9);
    assert.ok(Math.abs(error) < 1e-9);
  });

  it('handles two points', () => {
    const points: [number,number][] = [[0,0],[1,1]];
    const { segments } = segmentedLeastSquares(points, 0.5);
    assert.ok(segments.length >= 1);
  });
});
