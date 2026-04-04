/**
 * Octree: 3D spatial partitioning tree.
 * Recursively subdivides space into 8 octants for O(log n) spatial queries.
 */

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

function dist2(a: Point3D, b: Point3D): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
}

class OctreeNode {
  points: Point3D[] = [];
  children: (OctreeNode | null)[] = new Array(8).fill(null);
  divided = false;

  constructor(
    public center: Point3D,
    public halfSize: number,
    private capacity: number
  ) {}

  contains(p: Point3D): boolean {
    const h = this.halfSize;
    return (
      p.x >= this.center.x - h && p.x <= this.center.x + h &&
      p.y >= this.center.y - h && p.y <= this.center.y + h &&
      p.z >= this.center.z - h && p.z <= this.center.z + h
    );
  }

  /** Index 0-7 based on which octant p belongs to */
  octant(p: Point3D): number {
    return (
      (p.x >= this.center.x ? 4 : 0) |
      (p.y >= this.center.y ? 2 : 0) |
      (p.z >= this.center.z ? 1 : 0)
    );
  }

  subdivide(): void {
    const h = this.halfSize / 2;
    const { x, y, z } = this.center;
    const offsets: Point3D[] = [
      { x: x - h, y: y - h, z: z - h },
      { x: x - h, y: y - h, z: z + h },
      { x: x - h, y: y + h, z: z - h },
      { x: x - h, y: y + h, z: z + h },
      { x: x + h, y: y - h, z: z - h },
      { x: x + h, y: y - h, z: z + h },
      { x: x + h, y: y + h, z: z - h },
      { x: x + h, y: y + h, z: z + h },
    ];
    for (let i = 0; i < 8; i++) {
      this.children[i] = new OctreeNode(offsets[i], h, this.capacity);
    }
    this.divided = true;
    // redistribute
    for (const p of this.points) {
      this.children[this.octant(p)]!.insert(p);
    }
    this.points = [];
  }

  insert(p: Point3D): boolean {
    if (!this.contains(p)) return false;
    if (!this.divided) {
      this.points.push(p);
      if (this.points.length > this.capacity) this.subdivide();
      return true;
    }
    return this.children[this.octant(p)]?.insert(p) ?? false;
  }

  queryRange(center: Point3D, radius: number, result: Point3D[]): void {
    const h = this.halfSize;
    // AABB vs sphere overlap check
    const dx = Math.max(0, Math.abs(center.x - this.center.x) - h);
    const dy = Math.max(0, Math.abs(center.y - this.center.y) - h);
    const dz = Math.max(0, Math.abs(center.z - this.center.z) - h);
    if (dx * dx + dy * dy + dz * dz > radius * radius) return;

    if (!this.divided) {
      for (const p of this.points) {
        if (dist2(p, center) <= radius * radius) result.push(p);
      }
      return;
    }
    for (const child of this.children) child?.queryRange(center, radius, result);
  }

  nearest(query: Point3D, best: { dist2: number; point: Point3D | null }): void {
    // prune if this node can't improve best
    const h = this.halfSize;
    const dx = Math.max(0, Math.abs(query.x - this.center.x) - h);
    const dy = Math.max(0, Math.abs(query.y - this.center.y) - h);
    const dz = Math.max(0, Math.abs(query.z - this.center.z) - h);
    if (dx * dx + dy * dy + dz * dz >= best.dist2) return;

    if (!this.divided) {
      for (const p of this.points) {
        const d = dist2(p, query);
        if (d < best.dist2) { best.dist2 = d; best.point = p; }
      }
      return;
    }
    for (const child of this.children) child?.nearest(query, best);
  }

  count(): number {
    if (!this.divided) return this.points.length;
    return this.children.reduce((s, c) => s + (c?.count() ?? 0), 0);
  }
}

export class Octree {
  private root: OctreeNode;

  constructor(center: Point3D, halfSize: number, private capacity = 8) {
    this.root = new OctreeNode(center, halfSize, capacity);
  }

  insert(p: Point3D): void { this.root.insert(p); }

  queryRange(center: Point3D, radius: number): Point3D[] {
    const result: Point3D[] = [];
    this.root.queryRange(center, radius, result);
    return result;
  }

  nearest(query: Point3D): Point3D | null {
    const best = { dist2: Infinity, point: null as Point3D | null };
    this.root.nearest(query, best);
    return best.point;
  }

  size(): number { return this.root.count(); }
}
