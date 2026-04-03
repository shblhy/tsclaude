interface Edge {
  node: string;
  weight: number;
}

interface MSTEdge {
  from: string;
  to: string;
  weight: number;
}

export class Prim {
  static findMST(graph: Map<string, Edge[]>, start: string): MSTEdge[] {
    const mst: MSTEdge[] = [];
    const visited = new Set<string>([start]);
    const edges: Array<{ from: string; to: string; weight: number }> = [];

    const addEdges = (node: string) => {
      const neighbors = graph.get(node) || [];
      for (const { node: neighbor, weight } of neighbors) {
        if (!visited.has(neighbor)) {
          edges.push({ from: node, to: neighbor, weight });
        }
      }
    };

    addEdges(start);

    while (edges.length > 0) {
      edges.sort((a, b) => a.weight - b.weight);

      let minEdge: { from: string; to: string; weight: number } | null = null;
      let minIndex = -1;

      for (let i = 0; i < edges.length; i++) {
        if (!visited.has(edges[i].to)) {
          minEdge = edges[i];
          minIndex = i;
          break;
        }
      }

      if (!minEdge) break;

      edges.splice(minIndex, 1);
      mst.push(minEdge);
      visited.add(minEdge.to);
      addEdges(minEdge.to);

      for (let i = edges.length - 1; i >= 0; i--) {
        if (visited.has(edges[i].to)) {
          edges.splice(i, 1);
        }
      }
    }

    return mst;
  }

  static getMSTWeight(graph: Map<string, Edge[]>, start: string): number {
    const mst = this.findMST(graph, start);
    return mst.reduce((sum, edge) => sum + edge.weight, 0);
  }
}
