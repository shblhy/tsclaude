import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { convexHull3D, isInsideHull, Vec3 } from './convex_hull_3d.js';

describe('ConvexHull3D', () => {
  it('builds hull for cube vertices', () => {
    const pts: Vec3[] = [
      [0,0,0],[1,0,0],[0,1,0],[0,0,1],
      [1,1,0],[1,0,1],[0,1,1],[1,1,1]
    ];
    const hull = convexHull3D(pts);
    assert.ok(hull.length > 0); // should have faces
  });

  it('hull of tetrahedron has 4 faces', () => {
    const pts: Vec3[] = [[0,0,0],[1,0,0],[0,1,0],[0,0,1]];
    const hull = convexHull3D(pts);
    assert.equal(hull.length, 4);
  });

  it('point inside tetrahedron', () => {
    const pts: Vec3[] = [[0,0,0],[3,0,0],[0,3,0],[0,0,3]];
    const hull = convexHull3D(pts);
    assert.ok(isInsideHull([0.5, 0.5, 0.5], hull, pts));
  });

  it('point outside tetrahedron', () => {
    const pts: Vec3[] = [[0,0,0],[3,0,0],[0,3,0],[0,0,3]];
    const hull = convexHull3D(pts);
    assert.ok(!isInsideHull([5, 5, 5], hull, pts));
  });

  it('handles degenerate coplanar input gracefully', () => {
    const pts: Vec3[] = [[0,0,0],[1,0,0],[2,0,0],[3,0,0]]; // collinear
    // should not crash
    const hull = convexHull3D(pts);
    assert.ok(Array.isArray(hull));
  });
});
