interface Edge {
  node: string;
  weight: number;
}

interface ShortestPathResult {
  distance: number;
  path: string[];
}

export class Dijkstra {
  static shortestPath(graph: Map<string, Edge[]>, start: string, end: string): ShortestPathResult {
    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const unvisited = new Set<string>();

    for (const node of graph.keys()) {
      distances.set(node, node === start ? 0 : Infinity);
      previous.set(node, null);
      unvisited.add(node);
    }

    while (unvisited.size > 0) {
      let current: string | null = null;
      let minDist = Infinity;

      for (const node of unvisited) {
        const dist = distances.get(node)!;
        if (dist < minDist) {
          minDist = dist;
          current = node;
        }
      }

      if (!current || minDist === Infinity) break;

      unvisited.delete(current);

      if (current === end) break;

      const neighbors = graph.get(current) || [];
      for (const { node, weight } of neighbors) {
        const newDist = distances.get(current)! + weight;
        if (newDist < distances.get(node)!) {
          distances.set(node, newDist);
          previous.set(node, current);
        }
      }
    }

    const path: string[] = [];
    let current: string | null = end;

    while (current) {
      path.unshift(current);
      current = previous.get(current)!;
    }

    return {
      distance: distances.get(end)!,
      path: distances.get(end) === Infinity ? [] : path
    };
  }

  static allShortestPaths(graph: Map<string, Edge[]>, start: string): Map<string, number> {
    const distances = new Map<string, number>();
    const unvisited = new Set<string>();

    for (const node of graph.keys()) {
      distances.set(node, node === start ? 0 : Infinity);
      unvisited.add(node);
    }

    while (unvisited.size > 0) {
      let current: string | null = null;
      let minDist = Infinity;

      for (const node of unvisited) {
        const dist = distances.get(node)!;
        if (dist < minDist) {
          minDist = dist;
          current = node;
        }
      }

      if (!current || minDist === Infinity) break;

      unvisited.delete(current);

      const neighbors = graph.get(current) || [];
      for (const { node, weight } of neighbors) {
        const newDist = distances.get(current)! + weight;
        if (newDist < distances.get(node)!) {
          distances.set(node, newDist);
        }
      }
    }

    return distances;
  }
}
