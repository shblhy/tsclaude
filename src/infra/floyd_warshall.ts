export class FloydWarshall {
  static allPairsShortestPaths(graph: Map<string, Map<string, number>>): Map<string, Map<string, number>> {
    const nodes = Array.from(graph.keys());
    const dist = new Map<string, Map<string, number>>();

    for (const i of nodes) {
      dist.set(i, new Map());
      for (const j of nodes) {
        if (i === j) {
          dist.get(i)!.set(j, 0);
        } else {
          const weight = graph.get(i)?.get(j);
          dist.get(i)!.set(j, weight !== undefined ? weight : Infinity);
        }
      }
    }

    for (const k of nodes) {
      for (const i of nodes) {
        for (const j of nodes) {
          const throughK = dist.get(i)!.get(k)! + dist.get(k)!.get(j)!;
          if (throughK < dist.get(i)!.get(j)!) {
            dist.get(i)!.set(j, throughK);
          }
        }
      }
    }

    return dist;
  }

  static shortestPath(graph: Map<string, Map<string, number>>, start: string, end: string): number {
    const allPaths = this.allPairsShortestPaths(graph);
    return allPaths.get(start)?.get(end) ?? Infinity;
  }
}
