/** VPTree (Vantage-Point Tree): metric tree for nearest-neighbor in arbitrary metric spaces */
export class VPTree<T> {
  private root: VPNode<T> | null;
  private dist: (a: T, b: T) => number;

  constructor(points: T[], distFn: (a: T, b: T) => number) {
    this.dist = distFn;
    this.root = this.build(points.slice());
  }

  private build(items: T[]): VPNode<T> | null {
    if (items.length === 0) return null;
    if (items.length === 1) return { vp: items[0], mu: 0, left: null, right: null };
    // Pick vantage point (last element for simplicity)
    const vp = items[items.length - 1];
    const rest = items.slice(0, -1);
    // Compute distances from vp
    const dists = rest.map(p => ({ point: p, d: this.dist(vp, p) }));
    dists.sort((a, b) => a.d - b.d);
    const mid = Math.floor(dists.length / 2);
    const mu = dists[mid]?.d ?? 0;
    return {
      vp,
      mu,
      left: this.build(dists.slice(0, mid).map(x => x.point)),
      right: this.build(dists.slice(mid).map(x => x.point)),
    };
  }

  nearestNeighbor(query: T): T {
    let best = { point: this.root!.vp, dist: Infinity };
    this.nnSearch(this.root, query, best);
    return best.point;
  }

  private nnSearch(node: VPNode<T> | null, query: T, best: { point: T; dist: number }): void {
    if (!node) return;
    const d = this.dist(query, node.vp);
    if (d < best.dist) { best.dist = d; best.point = node.vp; }
    if (d < node.mu) {
      if (d - best.dist < node.mu) this.nnSearch(node.left, query, best);
      if (d + best.dist >= node.mu) this.nnSearch(node.right, query, best);
    } else {
      if (d + best.dist >= node.mu) this.nnSearch(node.right, query, best);
      if (d - best.dist < node.mu) this.nnSearch(node.left, query, best);
    }
  }

  kNearest(query: T, k: number): T[] {
    const heap: { point: T; dist: number }[] = [];
    this.knnSearch(this.root, query, k, heap);
    return heap.sort((a, b) => a.dist - b.dist).map(x => x.point);
  }

  private knnSearch(node: VPNode<T> | null, query: T, k: number, heap: { point: T; dist: number }[]): void {
    if (!node) return;
    const d = this.dist(query, node.vp);
    if (heap.length < k || d < heap[0].dist) {
      heap.push({ point: node.vp, dist: d });
      heap.sort((a, b) => b.dist - a.dist);
      if (heap.length > k) heap.shift();
    }
    const tau = heap.length >= k ? heap[0].dist : Infinity;
    if (d < node.mu) {
      if (d - tau < node.mu) this.knnSearch(node.left, query, k, heap);
      if (d + tau >= node.mu) this.knnSearch(node.right, query, k, heap);
    } else {
      if (d + tau >= node.mu) this.knnSearch(node.right, query, k, heap);
      if (d - tau < node.mu) this.knnSearch(node.left, query, k, heap);
    }
  }

  rangeSearch(query: T, radius: number): T[] {
    const results: T[] = [];
    this.rangeQuery(this.root, query, radius, results);
    return results;
  }

  private rangeQuery(node: VPNode<T> | null, query: T, radius: number, results: T[]): void {
    if (!node) return;
    const d = this.dist(query, node.vp);
    if (d <= radius) results.push(node.vp);
    if (d - radius < node.mu) this.rangeQuery(node.left, query, radius, results);
    if (d + radius >= node.mu) this.rangeQuery(node.right, query, radius, results);
  }
}

interface VPNode<T> {
  vp: T;
  mu: number;
  left: VPNode<T> | null;
  right: VPNode<T> | null;
}
