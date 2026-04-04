/**
 * Fisher-Yates (Knuth) Shuffle
 * Produces a uniformly random permutation in O(n) time.
 * Returns a new shuffled array; original is not mutated.
 */
export function fisherYatesShuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

/**
 * fisherYatesPartial - Partial shuffle to sample k elements without replacement.
 * More efficient than full shuffle when k << n.
 */
export function fisherYatesPartial<T>(arr: T[], k: number): T[] {
  const result = [...arr];
  const take = Math.min(k, result.length);
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(Math.random() * (result.length - i));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result.slice(0, take);
}

/**
 * seededShuffle - Deterministic shuffle using a linear congruential generator seed.
 */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  let s = seed | 0;
  function nextRand(): number {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 0x100000000;
  }
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}
