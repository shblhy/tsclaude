/**
 * Bitap (Shift-And) algorithm for exact and approximate string search.
 * Exact: O(nm/w) where w=32 bit word size. Pattern length limited to 31.
 * Fuzzy: Wu-Manber extension for k mismatches.
 */
export function bitapSearch(text: string, pattern: string): number[] {
  const m = pattern.length;
  if (m === 0 || m > 31) return [];
  const n = text.length;

  // Build character masks
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) {
    const c = pattern[i];
    mask.set(c, (mask.get(c) ?? 0) | (1 << i));
  }

  const accept = 1 << (m - 1);
  let state = 0;
  const result: number[] = [];

  for (let j = 0; j < n; j++) {
    state = ((state << 1) | 1) & (mask.get(text[j]) ?? 0);
    if (state & accept) result.push(j - m + 1);
  }
  return result;
}

export function bitapFuzzySearch(text: string, pattern: string, k: number): number[] {
  const m = pattern.length;
  if (m === 0 || m > 31) return [];
  const n = text.length;

  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) {
    const c = pattern[i];
    mask.set(c, (mask.get(c) ?? 0) | (1 << i));
  }

  const accept = 1 << (m - 1);
  // states[e] = bitap state for e errors
  const states = new Array(k + 1).fill(0);
  const result: number[] = [];

  for (let j = 0; j < n; j++) {
    const charMask = mask.get(text[j]) ?? 0;
    let prev = states[0];
    states[0] = ((states[0] << 1) | 1) & charMask;
    for (let e = 1; e <= k; e++) {
      const next = ((states[e] << 1) | 1) & charMask;
      // substitution | insertion | deletion
      const newState = next | ((prev << 1) | 1) | (prev << 1) | states[e - 1];
      prev = states[e];
      states[e] = newState;
    }
    if (states[k] & accept) result.push(j - m + 1);
  }
  return result;
}
