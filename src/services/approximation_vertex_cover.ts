// 2-Approximation for Minimum Vertex Cover
// Algorithm: greedily pick uncovered edges, add both endpoints
// Guarantee: cover size <= 2 * OPT

export function approxVertexCover(
  n: number,
  edges: [number, number][]
): Set<number> {
  const cover = new Set<number>();
  const remaining = new Set(edges.map((_, i) => i));

  for (const idx of remaining) {
    const [u, v] = edges[idx];
    if (!cover.has(u) && !cover.has(v)) {
      // Add both endpoints of this uncovered edge
      cover.add(u);
      cover.add(v);
      // Remove all edges incident to u or v (they're now covered)
      for (const j of [...remaining]) {
        const [a, b] = edges[j];
        if (a === u || a === v || b === u || b === v) {
          remaining.delete(j);
        }
      }
    }
  }
  return cover;
}
