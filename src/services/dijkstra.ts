/**
 * Dijkstra - 最短路径算法
 *
 * 实现 Dijkstra 单源最短路径算法，适用于非负权重图。
 * 返回从起点到所有可达节点的最短距离和路径。
 */

export interface Edge {
  to: string;
  weight: number;
}

export interface DijkstraResult {
  distances: Map<string, number>;
  previous: Map<string, string | null>;
}

export function dijkstra(
  graph: Map<string, Edge[]>,
  start: string
): DijkstraResult {
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const visited = new Set<string>();

  // 初始化所有节点距离为无穷大
  for (const node of graph.keys()) {
    distances.set(node, Infinity);
    previous.set(node, null);
  }
  distances.set(start, 0);

  while (true) {
    // 找到未访问节点中距离最小的
    let current: string | null = null;
    let minDist = Infinity;
    for (const [node, dist] of distances) {
      if (!visited.has(node) && dist < minDist) {
        minDist = dist;
        current = node;
      }
    }

    if (current === null) break;
    visited.add(current);

    const edges = graph.get(current) ?? [];
    for (const edge of edges) {
      if (visited.has(edge.to)) continue;
      const newDist = distances.get(current)! + edge.weight;
      if (newDist < (distances.get(edge.to) ?? Infinity)) {
        distances.set(edge.to, newDist);
        previous.set(edge.to, current);
      }
    }
  }

  return { distances, previous };
}

/** 从 Dijkstra 结果中重建路径 */
export function reconstructPath(
  previous: Map<string, string | null>,
  start: string,
  end: string
): string[] | null {
  const path: string[] = [];
  let current: string | null = end;

  while (current !== null) {
    path.unshift(current);
    if (current === start) return path;
    current = previous.get(current) ?? null;
  }

  return null; // 不可达
}
