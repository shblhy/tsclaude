// AHU algorithm for tree isomorphism
function canonical(adj: number[][], root: number, parent: number): string {
  const children = adj[root].filter(v => v !== parent);
  const childLabels = children.map(c => canonical(adj, c, root)).sort();
  return `(${childLabels.join('')})`;
}

function treeCenter(adj: number[][]): number[] {
  const n = adj.length;
  if (n === 1) return [0];
  
  let degree = adj.map(a => a.length);
  let leaves = degree.map((d, i) => d === 1 ? i : -1).filter(x => x >= 0);
  let remaining = n;
  
  while (remaining > 2) {
    remaining -= leaves.length;
    const newLeaves: number[] = [];
    for (const l of leaves) {
      for (const v of adj[l]) {
        degree[v]--;
        if (degree[v] === 1) newLeaves.push(v);
      }
      degree[l] = 0;
    }
    leaves = newLeaves;
  }
  
  return leaves;
}

export function areTreesIsomorphic(adj1: number[][], adj2: number[][]): boolean {
  if (adj1.length !== adj2.length) return false;
  if (adj1.length === 0) return true;
  
  const centers1 = treeCenter(adj1);
  const centers2 = treeCenter(adj2);
  
  for (const c1 of centers1) {
    for (const c2 of centers2) {
      if (canonical(adj1, c1, -1) === canonical(adj2, c2, -1)) return true;
    }
  }
  return false;
}
