// K-D Tree: spatial partitioning for nearest neighbor search
type Point = number[];

interface KDNode {
  point: Point;
  left: KDNode | null;
  right: KDNode | null;
  axis: number;
}

export class KDTree {
  private root: KDNode | null;
  private k: number;

  constructor(points: Point[]) {
    this.k = points.length > 0 ? points[0].length : 2;
    this.root = this.build([...points], 0);
  }

  private build(pts: Point[], depth: number): KDNode | null {
    if (pts.length === 0) return null;
    const axis = depth % this.k;
    pts.sort((a, b) => a[axis] - b[axis]);
    const mid = Math.floor(pts.length / 2);
    return {
      point: pts[mid], axis,
      left: this.build(pts.slice(0, mid), depth + 1),
      right: this.build(pts.slice(mid + 1), depth + 1),
    };
  }

  private dist2(a: Point, b: Point): number {
    return a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
  }

  private nnSearch(node: KDNode | null, target: Point, best: { pt: Point; d: number }): void {
    if (!node) return;
    const d = this.dist2(target, node.point);
    if (d < best.d) { best.d = d; best.pt = node.point; }
    const diff = target[node.axis] - node.point[node.axis];
    const [near, far] = diff <= 0 ? [node.left, node.right] : [node.right, node.left];
    this.nnSearch(near, target, best);
    if (diff * diff < best.d) this.nnSearch(far, target, best);
  }

  nearestNeighbor(target: Point): Point | null {
    if (!this.root) return null;
    const best = { pt: this.root.point, d: Infinity };
    this.nnSearch(this.root, target, best);
    return best.pt;
  }

  private knnSearch(node: KDNode | null, target: Point, k: number, heap: {pt: Point; d: number}[]): void {
    if (!node) return;
    const d = this.dist2(target, node.point);
    if (heap.length < k) {
      heap.push({pt: node.point, d});
      heap.sort((a,b) => b.d - a.d);
    } else if (d < heap[0].d) {
      heap[0] = {pt: node.point, d};
      heap.sort((a,b) => b.d - a.d);
    }
    const diff = target[node.axis] - node.point[node.axis];
    const [near, far] = diff <= 0 ? [node.left, node.right] : [node.right, node.left];
    this.knnSearch(near, target, k, heap);
    if (heap.length < k || diff * diff < heap[0].d) this.knnSearch(far, target, k, heap);
  }

  kNearestNeighbors(target: Point, k: number): Point[] {
    const heap: {pt: Point; d: number}[] = [];
    this.knnSearch(this.root, target, k, heap);
    return heap.sort((a,b) => a.d - b.d).map(h => h.pt);
  }

  private rangeSearch_(node: KDNode | null, lo: Point, hi: Point, res: Point[]): void {
    if (!node) return;
    const inRange = node.point.every((v, i) => v >= lo[i] && v <= hi[i]);
    if (inRange) res.push(node.point);
    if (node.point[node.axis] >= lo[node.axis]) this.rangeSearch_(node.left, lo, hi, res);
    if (node.point[node.axis] <= hi[node.axis]) this.rangeSearch_(node.right, lo, hi, res);
  }

  rangeSearch(lo: Point, hi: Point): Point[] {
    const res: Point[] = [];
    this.rangeSearch_(this.root, lo, hi, res);
    return res;
  }
}
