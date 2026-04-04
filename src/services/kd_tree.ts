/**
 * K-D Tree - k-dimensional space partitioning for nearest neighbor search.
 */
interface KDNode {
  point: number[];
  left: KDNode | null;
  right: KDNode | null;
}

function distance(a: number[], b: number[]): number {
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
}

function buildTree(points: number[][], depth = 0): KDNode | null {
  if (points.length === 0) return null;
  const k = points[0].length;
  const axis = depth % k;
  const sorted = [...points].sort((a, b) => a[axis] - b[axis]);
  const mid = Math.floor(sorted.length / 2);
  return {
    point: sorted[mid],
    left: buildTree(sorted.slice(0, mid), depth + 1),
    right: buildTree(sorted.slice(mid + 1), depth + 1),
  };
}

export class KDTree {
  private root: KDNode | null;
  private k: number;

  constructor(points: number[][]) {
    this.k = points[0]?.length ?? 2;
    this.root = buildTree(points);
  }

  nearestNeighbor(target: number[]): number[] | null {
    let best: number[] | null = null;
    let bestDist = Infinity;

    const search = (node: KDNode | null, depth: number): void => {
      if (!node) return;
      const d = distance(node.point, target);
      if (d < bestDist) {
        bestDist = d;
        best = node.point;
      }
      const axis = depth % this.k;
      const diff = target[axis] - node.point[axis];
      const near = diff < 0 ? node.left : node.right;
      const far = diff < 0 ? node.right : node.left;
      search(near, depth + 1);
      if (Math.abs(diff) < bestDist) search(far, depth + 1);
    };

    search(this.root, 0);
    return best;
  }

  rangeSearch(center: number[], radius: number): number[][] {
    const result: number[][] = [];
    const search = (node: KDNode | null, depth: number): void => {
      if (!node) return;
      if (distance(node.point, center) <= radius) result.push(node.point);
      const axis = depth % this.k;
      const diff = center[axis] - node.point[axis];
      if (diff - radius < 0) search(node.left, depth + 1);
      if (diff + radius >= 0) search(node.right, depth + 1);
    };
    search(this.root, 0);
    return result;
  }

  kNearestNeighbors(target: number[], k: number): number[][] {
    const heap: Array<[number, number[]]> = [];

    const search = (node: KDNode | null, depth: number): void => {
      if (!node) return;
      const d = distance(node.point, target);
      if (heap.length < k) {
        heap.push([d, node.point]);
        heap.sort((a, b) => b[0] - a[0]);
      } else if (d < heap[0][0]) {
        heap[0] = [d, node.point];
        heap.sort((a, b) => b[0] - a[0]);
      }
      const axis = depth % this.k;
      const diff = target[axis] - node.point[axis];
      const near = diff < 0 ? node.left : node.right;
      const far = diff < 0 ? node.right : node.left;
      search(near, depth + 1);
      if (heap.length < k || Math.abs(diff) < heap[0][0]) {
        search(far, depth + 1);
      }
    };

    search(this.root, 0);
    return heap.map(([, p]) => p);
  }
}
