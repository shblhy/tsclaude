// Greedy Set Cover: O(log n) approximation; O(n*m) per iteration

export function greedySetCover<T>(universe: T[], sets: T[][]): number[] {
  if (universe.length === 0) return [];
  const uncovered = new Set(universe);
  const used = new Uint8Array(sets.length);
  const result: number[] = [];

  while (uncovered.size > 0) {
    // Pick set with most uncovered elements
    let best = -1, bestCount = 0;
    for (let i = 0; i < sets.length; i++) {
      if (used[i]) continue;
      let count = 0;
      for (const e of sets[i]) if (uncovered.has(e)) count++;
      if (count > bestCount) { bestCount = count; best = i; }
    }
    if (best === -1 || bestCount === 0) break; // can't cover remaining
    used[best] = 1;
    result.push(best);
    for (const e of sets[best]) uncovered.delete(e);
  }

  return result;
}
