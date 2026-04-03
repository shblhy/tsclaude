interface Edge {
  node: string;
  cost: number;
}

interface PathResult {
  cost: number;
  path: string[];
}

export class AStar {
  static findPath(
    graph: Map<string, Edge[]>,
    start: string,
    goal: string,
    heuristic: (node: string) => number
  ): PathResult {
    const openSet = new Set([start]);
    const cameFrom = new Map<string, string>();
    const gScore = new Map<string, number>();
    const fScore = new Map<string, number>();

    gScore.set(start, 0);
    fScore.set(start, heuristic(start));

    while (openSet.size > 0) {
      let current: string | null = null;
      let minF = Infinity;

      for (const node of openSet) {
        const f = fScore.get(node) ?? Infinity;
        if (f < minF) {
          minF = f;
          current = node;
        }
      }

      if (!current) break;

      if (current === goal) {
        const path: string[] = [];
        let node: string | undefined = current;

        while (node) {
          path.unshift(node);
          node = cameFrom.get(node);
        }

        return { cost: gScore.get(goal)!, path };
      }

      openSet.delete(current);

      const neighbors = graph.get(current) || [];
      for (const { node: neighbor, cost } of neighbors) {
        const tentativeG = gScore.get(current)! + cost;

        if (tentativeG < (gScore.get(neighbor) ?? Infinity)) {
          cameFrom.set(neighbor, current);
          gScore.set(neighbor, tentativeG);
          fScore.set(neighbor, tentativeG + heuristic(neighbor));
          openSet.add(neighbor);
        }
      }
    }

    return { cost: Infinity, path: [] };
  }
}
