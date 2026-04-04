/** BallTree: metric tree for efficient nearest-neighbor search in high dimensions */
export class BallTree {
  private root: BallNode | null;

  constructor(points: number[][]) {
    this.root = this.build(points.map((p, i) => ({ point: p, idx: i })));
  }

  private build(items: { point: number[]; idx: number }[]): BallNode | null {
    if (items.length === 0) return null;
    if (items.length === 1) {
      return { center: items[0].point, radius: 0, point: items[0].point, left: null, right: null };
    }
    // Find dimension with max variance
    const dim = items[0].point.length;
    let bestDim = 0, bestSpread = -1;
    for (let d = 0; d < dim; d++) {
      const vals = items.map(x => x.point[d]);
      const spread = Math.max(...vals) - Math.min(...vals);
      if (spread > bestSpread) { bestSpread = spread; bestDim = d; }
    }
    // Sort and split
    items.sort((a, b) => a.point[bestDim] - b.point[bestDim]);
    const mid = Math.floor(items.length / 2);
    const medianPoint = items[mid].point;
    const left = this.build(items.slice(0, mid));
    const right = this.build(items.slice(mid + 1));
    // Compute enclosing ball
    const center = this.centroid(items.map(x => x.point));
    const radius = Math.max(...items.map(x => this.dist(center, x.point)));
    return { center, radius, point: medianPoint, left, right };
  }

  private centroid(points: number[][]): number[] {
    const dim = points[0].length;
    return Array.from({ length: dim }, (_, d) =>
      points.reduce((s, p) => s + p[d], 0) / points.length
    );
  }

  private dist(a: number[], b: number[]): number {
    return Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));
  }

  nearestNeighbor(query: number[]): number[] {
    let best = { point: [] as number[], dist: Infinity };
    this.nnSearch(this.root, query, best);
    return best.point;
  }

  private nnSearch(node: BallNode | null, query: number[], best: { point: number[]; dist: number }): void {
    if (!node) return;
    const d = this.dist(query, node.center);
    if (d - node.radius >= best.dist) return; // prune
    const dp = this.dist(query, node.point);
    if (dp < best.dist) { best.dist = dp; best.point = node.point; }
    // Visit closer child first
    const lDist = node.left ? this.dist(query, node.left.center) : Infinity;
    const rDist = node.right ? this.dist(query, node.right.center) : Infinity;
    if (lDist <= rDist) {
      this.nnSearch(node.left, query, best);
      this.nnSearch(node.right, query, best);
    } else {
      this.nnSearch(node.right, query, best);
      this.nnSearch(node.left, query, best);
    }
  }

  kNearestNeighbors(query: number[], k: number): number[][] {
    const heap: { point: number[]; dist: number }[] = [];
    this.knnSearch(this.root, query, k, heap);
    return heap.sort((a, b) => a.dist - b.dist).map(x => x.point);
  }

  private knnSearch(node: BallNode | null, query: number[], k: number, heap: { point: number[]; dist: number }[]): void {
    if (!node) return;
    const worstDist = heap.length >= k ? Math.max(...heap.map(x => x.dist)) : Infinity;
    const d = this.dist(query, node.center);
    if (d - node.radius >= worstDist && heap.length >= k) return;
    const dp = this.dist(query, node.point);
    if (dp < worstDist || heap.length < k) {
      heap.push({ point: node.point, dist: dp });
      if (heap.length > k) {
        const maxIdx = heap.reduce((mi, x, i) => x.dist > heap[mi].dist ? i : mi, 0);
        heap.splice(maxIdx, 1);
      }
    }
    this.knnSearch(node.left, query, k, heap);
    this.knnSearch(node.right, query, k, heap);
  }

  rangeSearch(query: number[], radius: number): number[][] {
    const results: number[][] = [];
    this.rangeQuery(this.root, query, radius, results);
    return results;
  }

  private rangeQuery(node: BallNode | null, query: number[], radius: number, results: number[][]): void {
    if (!node) return;
    if (this.dist(query, node.center) - node.radius > radius) return;
    if (this.dist(query, node.point) <= radius) results.push(node.point);
    this.rangeQuery(node.left, query, radius, results);
    this.rangeQuery(node.right, query, radius, results);
  }
}

interface BallNode {
  center: number[];
  radius: number;
  point: number[];
  left: BallNode | null;
  right: BallNode | null;
}
