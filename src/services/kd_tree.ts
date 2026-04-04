/**
 * K-d Tree 空间划分数据结构
 * - 支持高效的最近邻搜索
 * - 支持 k 近邻搜索
 */

type Point = number[];

interface KdNode {
  point: Point;
  axis: number;
  left?: KdNode;
  right?: KdNode;
}

function dist2(a: Point, b: Point): number {
  return a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
}

function buildKd(pts: Point[], depth: number): KdNode | undefined {
  if (pts.length === 0) return undefined;
  const k = pts[0].length;
  const axis = depth % k;
  pts.sort((a, b) => a[axis] - b[axis]);
  const mid = pts.length >> 1;
  return {
    point: pts[mid],
    axis,
    left: buildKd(pts.slice(0, mid), depth + 1),
    right: buildKd(pts.slice(mid + 1), depth + 1),
  };
}

export class KdTree {
  private root: KdNode | undefined;

  constructor(points: Point[]) {
    this.root = buildKd([...points], 0);
  }

  nearestNeighbor(query: Point): Point {
    let best: Point = [];
    let bestDist = Infinity;

    const search = (node: KdNode | undefined) => {
      if (!node) return;
      const d = dist2(query, node.point);
      if (d < bestDist) { bestDist = d; best = node.point; }
      const diff = query[node.axis] - node.point[node.axis];
      const [near, far] = diff <= 0 ? [node.left, node.right] : [node.right, node.left];
      search(near);
      if (diff * diff < bestDist) search(far);
    };

    search(this.root);
    return best;
  }

  kNearestNeighbors(query: Point, k: number): Point[] {
    const results: [number, Point][] = [];

    const search = (node: KdNode | undefined) => {
      if (!node) return;
      const d = dist2(query, node.point);
      results.push([d, node.point]);
      const diff = query[node.axis] - node.point[node.axis];
      const [near, far] = diff <= 0 ? [node.left, node.right] : [node.right, node.left];
      search(near);
      // 只有当far子树可能包含更近的点时才搜索
      const worstKth = results.length >= k
        ? results.sort((a, b) => a[0] - b[0])[Math.min(k - 1, results.length - 1)][0]
        : Infinity;
      if (diff * diff <= worstKth) search(far);
    };

    search(this.root);
    return results
      .sort((a, b) => a[0] - b[0])
      .slice(0, k)
      .map((r) => r[1]);
  }
}
