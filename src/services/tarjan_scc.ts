/**
 * Tarjan's Strongly Connected Components algorithm.
 * Returns array of SCCs, each SCC is an array of node indices.
 */
export function tarjanSCC(adj: Map<number, number[]>, numNodes: number): number[][] {
  const index: number[] = new Array(numNodes).fill(-1);
  const lowlink: number[] = new Array(numNodes).fill(0);
  const onStack: boolean[] = new Array(numNodes).fill(false);
  const stack: number[] = [];
  const sccs: number[][] = [];
  let counter = 0;

  function strongconnect(v: number): void {
    index[v] = counter;
    lowlink[v] = counter;
    counter++;
    stack.push(v);
    onStack[v] = true;

    for (const w of (adj.get(v) ?? [])) {
      if (index[w] === -1) {
        strongconnect(w);
        lowlink[v] = Math.min(lowlink[v], lowlink[w]);
      } else if (onStack[w]) {
        lowlink[v] = Math.min(lowlink[v], index[w]);
      }
    }

    if (lowlink[v] === index[v]) {
      const scc: number[] = [];
      let w: number;
      do {
        w = stack.pop()!;
        onStack[w] = false;
        scc.push(w);
      } while (w !== v);
      sccs.push(scc);
    }
  }

  for (let v = 0; v < numNodes; v++) {
    if (index[v] === -1) {
      strongconnect(v);
    }
  }

  return sccs;
}
