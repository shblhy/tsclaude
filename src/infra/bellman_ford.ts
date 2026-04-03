interface Edge {
  from: string;
  to: string;
  weight: number;
}

interface ShortestPathResult {
  distance: number;
  path: string[];
  hasNegativeCycle?: boolean;
}

export class BellmanFord {
  static shortestPath(edges: Edge[], nodes: string[], start: string, end: string): ShortestPathResult {
    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();

    for (const node of nodes) {
      distances.set(node, node === start ? 0 : Infinity);
      previous.set(node, null);
    }

    for (let i = 0; i < nodes.length - 1; i++) {
      for (const { from, to, weight } of edges) {
        const dist = distances.get(from)!;
        if (dist !== Infinity && dist + weight < distances.get(to)!) {
          distances.set(to, dist + weight);
          previous.set(to, from);
        }
      }
    }

    for (const { from, to, weight } of edges) {
      const dist = distances.get(from)!;
      if (dist !== Infinity && dist + weight < distances.get(to)!) {
        return { distance: 0, path: [], hasNegativeCycle: true };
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
      path: distances.get(end) === Infinity ? [] : path,
      hasNegativeCycle: false
    };
  }

  static allShortestPaths(edges: Edge[], nodes: string[], start: string): Map<string, number> {
    const distances = new Map<string, number>();

    for (const node of nodes) {
      distances.set(node, node === start ? 0 : Infinity);
    }

    for (let i = 0; i < nodes.length - 1; i++) {
      for (const { from, to, weight } of edges) {
        const dist = distances.get(from)!;
        if (dist !== Infinity && dist + weight < distances.get(to)!) {
          distances.set(to, dist + weight);
        }
      }
    }

    return distances;
  }
}
