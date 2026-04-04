// Weisfeiler-Leman graph isomorphism heuristic: iterative neighborhood hashing

function hashLabels(labels: string[]): string {
  // Simple deterministic hash of sorted neighbor labels + own label
  let h = 0;
  for (const s of labels) {
    for (let i = 0; i < s.length; i++) {
      h = (Math.imul(31, h) + s.charCodeAt(i)) >>> 0;
    }
  }
  return h.toString(36);
}

function oneRound(adj: number[][], labels: string[]): string[] {
  const next: string[] = [];
  for (let v = 0; v < adj.length; v++) {
    const neighborLabels = adj[v].map(u => labels[u]).sort();
    next.push(hashLabels([labels[v], ...neighborLabels]));
  }
  return next;
}

export function wlHash(adj: number[][], rounds = 3): string {
  let labels = adj.map((_, i) => adj[i].length.toString());
  for (let r = 0; r < rounds; r++) {
    labels = oneRound(adj, labels);
  }
  // Canonical form: sorted multiset of final labels
  return [...labels].sort().join(",");
}

export function wlKernel(adjA: number[][], adjB: number[][], rounds = 3): number {
  // Count matching label frequencies across all rounds
  let score = 0;
  let labelsA = adjA.map((_, i) => adjA[i].length.toString());
  let labelsB = adjB.map((_, i) => adjB[i].length.toString());

  for (let r = 0; r <= rounds; r++) {
    const freqA = new Map<string, number>();
    const freqB = new Map<string, number>();
    for (const l of labelsA) freqA.set(l, (freqA.get(l) ?? 0) + 1);
    for (const l of labelsB) freqB.set(l, (freqB.get(l) ?? 0) + 1);
    for (const [l, ca] of freqA) {
      const cb = freqB.get(l) ?? 0;
      score += ca * cb;
    }
    if (r < rounds) {
      labelsA = oneRound(adjA, labelsA);
      labelsB = oneRound(adjB, labelsB);
    }
  }
  return score;
}
