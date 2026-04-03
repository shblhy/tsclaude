interface Edge {
  from: string;
  to: string;
  weight: number;
}

export class Kruskal {
  static findMST(edges: Edge[]): Edge[] {
    const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);
    const parent = new Map<string, string>();
    const rank = new Map<string, number>();
    const mst: Edge[] = [];

    const find = (node: string): string => {
      if (!parent.has(node)) {
        parent.set(node, node);
        rank.set(node, 0);
      }

      if (parent.get(node) !== node) {
        parent.set(node, find(parent.get(node)!));
      }

      return parent.get(node)!;
    };

    const union = (a: string, b: string): boolean => {
      const rootA = find(a);
      const rootB = find(b);

      if (rootA === rootB) return false;

      const rankA = rank.get(rootA)!;
      const rankB = rank.get(rootB)!;

      if (rankA < rankB) {
        parent.set(rootA, rootB);
      } else if (rankA > rankB) {
        parent.set(rootB, rootA);
      } else {
        parent.set(rootB, rootA);
        rank.set(rootA, rankA + 1);
      }

      return true;
    };

    for (const edge of sortedEdges) {
      if (union(edge.from, edge.to)) {
        mst.push(edge);
      }
    }

    return mst;
  }

  static getMSTWeight(edges: Edge[]): number {
    const mst = this.findMST(edges);
    return mst.reduce((sum, edge) => sum + edge.weight, 0);
  }
}
