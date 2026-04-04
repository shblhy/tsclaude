/** KD-Tree with range search and k-nearest-neighbor queries */

type Point = number[];

interface KDNode {
  point: Point;
  left: KDNode | null;
  right: KDNode | null;
  axis: number;
}

export class KDTreeRange {
  private root: KDNode | null;
  private readonly k: number;

  constructor(points: Point[]) {
    this.k = points.length > 0 ? points[0].length : 2;
    this.root = this.build(points.slice(), 0);
  }

  private build(pts: Point[], depth: number): KDNode | null {
    if (pts.length === 0) return null;
    const axis = depth % this.k;
    pts.sort((a, b) => a[axis] - b[axis]);
    const mid = Math.floor(pts.length / 2);
    return {
      point: pts[mid],
      axis,
      left: this.build(pts.slice(0, mid), depth + 1),
      right: this.build(pts.slice(mid + 1), depth + 1),
    };
  }

  private dist(a: Point, b: Point): number {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
    return Math.sqrt(s);
  }

  nearest(query: Point): Point | null {
    if (!this.root) return null;
    let best: Point | null = null;
    let bestDist = Infinity;

    const search = (node: KDNode | null) => {
      if (!node) return;
      const d = this.dist(node.point, query);
      if (d < bestDist) { bestDist = d; best = node.point; }
      const diff = query[node.axis] - node.point[node.axis];
      const near = diff <= 0 ? node.left : node.right;
      const far = diff <= 0 ? node.right : node.left;
      search(near);
      if (Math.abs(diff) < bestDist) search(far);
    };

    search(this.root);
    return best;
  }

  rangeSearch(lo: Point, hi: Point): Point[] {
    const result: Point[] = [];
    const search = (node: KDNode | null) => {
      if (!node) return;
      let inRange = true;
      for (let i = 0; i < this.k; i++) {
        if (node.point[i] < lo[i] || node.point[i] > hi[i]) { inRange = false; break; }
      }
      if (inRange) result.push(node.point);
      if (node.point[node.axis] >= lo[node.axis]) search(node.left);
      if (node.point[node.axis] <= hi[node.axis]) search(node.right);
    };
    search(this.root);
    return result;
  }

  kNearest(query: Point, k: number): Point[] {
    // Max-heap of size k using sorted array
    const heap: Array<[number, Point]> = [];
    const search = (node: KDNode | null) => {
      if (!node) return;
      const d = this.dist(node.point, query);
      if (heap.length < k || d < heap[0][0]) {
        heap.push([d, node.point]);
        heap.sort((a, b) => b[0] - a[0]);
        if (heap.length > k) heap.shift();
      }
      const diff = query[node.axis] - node.point[node.axis];
      const near = diff <= 0 ? node.left : node.right;
      const far = diff <= 0 ? node.right : node.left;
      search(near);
      if (heap.length < k || Math.abs(diff) < heap[0][0]) search(far);
    };
    search(this.root);
    return heap.sort((a, b) => a[0] - b[0]).map(h => h[1]);
  }
}
