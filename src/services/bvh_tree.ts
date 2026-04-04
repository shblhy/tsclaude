/**
 * Bounding Volume Hierarchy (BVH) tree for fast AABB overlap queries.
 * Uses median-split construction on the longest axis.
 */

export interface Vec2 { x: number; y: number; }
export interface AABB { min: Vec2; max: Vec2; }
export interface BVHObject { id: number; aabb: AABB; }

function overlaps(a: AABB, b: AABB): boolean {
  return a.min.x <= b.max.x && a.max.x >= b.min.x &&
         a.min.y <= b.max.y && a.max.y >= b.min.y;
}

function union(a: AABB, b: AABB): AABB {
  return {
    min: { x: Math.min(a.min.x, b.min.x), y: Math.min(a.min.y, b.min.y) },
    max: { x: Math.max(a.max.x, b.max.x), y: Math.max(a.max.y, b.max.y) },
  };
}

function centroid(a: AABB): Vec2 {
  return { x: (a.min.x + a.max.x) / 2, y: (a.min.y + a.max.y) / 2 };
}

interface BVHNode {
  aabb: AABB;
  left: BVHNode | null;
  right: BVHNode | null;
  objects: BVHObject[]; // only leaf
}

function build(objects: BVHObject[]): BVHNode {
  if (objects.length === 0) {
    return { aabb: { min: { x: 0, y: 0 }, max: { x: 0, y: 0 } }, left: null, right: null, objects: [] };
  }
  let aabb = objects[0].aabb;
  for (let i = 1; i < objects.length; i++) aabb = union(aabb, objects[i].aabb);

  if (objects.length <= 4) {
    return { aabb, left: null, right: null, objects };
  }

  // Split on longest axis by centroid median
  const dx = aabb.max.x - aabb.min.x;
  const dy = aabb.max.y - aabb.min.y;
  const axis = dx >= dy ? "x" : "y";
  const sorted = [...objects].sort((a, b) => centroid(a.aabb)[axis] - centroid(b.aabb)[axis]);
  const mid = Math.floor(sorted.length / 2);
  return {
    aabb,
    left: build(sorted.slice(0, mid)),
    right: build(sorted.slice(mid)),
    objects: [],
  };
}

function queryNode(node: BVHNode, query: AABB, result: BVHObject[]): void {
  if (!overlaps(node.aabb, query)) return;
  if (node.left === null && node.right === null) {
    for (const obj of node.objects) {
      if (overlaps(obj.aabb, query)) result.push(obj);
    }
    return;
  }
  if (node.left) queryNode(node.left, query, result);
  if (node.right) queryNode(node.right, query, result);
}

export class BVHTree {
  private root: BVHNode;

  constructor(objects: BVHObject[]) {
    this.root = build(objects);
  }

  query(aabb: AABB): BVHObject[] {
    const result: BVHObject[] = [];
    queryNode(this.root, aabb, result);
    return result;
  }
}
