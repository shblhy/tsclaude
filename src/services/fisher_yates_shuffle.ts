/**
 * Fisher-Yates (Knuth) shuffle: produces a uniformly random permutation in O(n).
 * Also includes reservoir sampling for streaming data.
 */

/**
 * In-place Fisher-Yates shuffle using Math.random().
 */
export function fisherYatesShuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Seeded Fisher-Yates shuffle with a deterministic LCG RNG.
 */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  let s = seed;
  const rand = (): number => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0x100000000;
  };

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Reservoir sampling: select k items uniformly at random from a stream/array.
 * Uses Algorithm R (Vitter, 1985). O(n) time, O(k) space.
 */
export function reservoirSample<T>(stream: T[], k: number, seed?: number): T[] {
  let s = seed ?? Date.now();
  const rand = (): number => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0x100000000;
  };

  const reservoir: T[] = [];
  for (let i = 0; i < stream.length; i++) {
    if (i < k) {
      reservoir.push(stream[i]);
    } else {
      const j = Math.floor(rand() * (i + 1));
      if (j < k) {
        reservoir[j] = stream[i];
      }
    }
  }
  return reservoir;
}
