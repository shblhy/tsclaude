// Chromatic polynomial via deletion-contraction; exponential time

type Edge = [number, number];

function edgeKey(u: number, v: number): string {
  return u < v ? `${u},${v}` : `${v},${u}`;
}

function contract(n: number, edges: Edge[], u: number, v: number): [number, Edge[]] {
  // Merge v into u: replace all occurrences of v with u, remove self-loops
  const newEdges = edges
    .map(([a, b]): Edge => [a === v ? u : a, b === v ? u : b])
    .filter(([a, b]) => a !== b);
  // Remove duplicate edges
  const seen = new Set<string>();
  const deduped: Edge[] = [];
  for (const e of newEdges) {
    const k = edgeKey(e[0], e[1]);
    if (!seen.has(k)) { seen.add(k); deduped.push(e); }
  }
  return [n - 1, deduped];
}

function compute(n: number, edges: Edge[], k: number): number {
  if (edges.length === 0) {
    let result = 1;
    for (let i = 0; i < n; i++) result *= k;
    return result;
  }
  const [u, v] = edges[0];
  const deleted = compute(n, edges.slice(1), k);
  const [cn, ce] = contract(n, edges.slice(1), u, v);
  const contracted = compute(cn, ce, k);
  return deleted - contracted;
}

export function chromaticPolynomial(n: number, edges: Edge[]): (k: number) => number {
  return (k: number) => compute(n, edges, k);
}
