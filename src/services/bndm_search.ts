/**
 * BNDM (Backward Nondeterministic DAWG Matching) search algorithm.
 * Combines backward matching with bit-parallel NFA simulation.
 * O(n/m) best case, O(nm) worst case, O(sigma + m) preprocessing.
 * Works best for patterns up to word size (64 bits).
 */

const BITS = 32; // use 32-bit integers for JS bitwise ops

/** Precompute character bitmasks for pattern. */
function buildMasks(pattern: string): Map<number, number> {
  const masks = new Map<number, number>();
  const m = pattern.length;
  for (let i = 0; i < m; i++) {
    const code = pattern.charCodeAt(i);
    const bit = 1 << (m - 1 - i);
    masks.set(code, (masks.get(code) ?? 0) | bit);
  }
  return masks;
}

/**
 * Find first occurrence of pattern in text using BNDM.
 * Returns -1 if not found.
 */
export function bndmSearch(text: string, pattern: string): number {
  const n = text.length;
  const m = pattern.length;
  if (m === 0) return 0;
  if (m > n || m > BITS) return fallbackSearch(text, pattern);

  const masks = buildMasks(pattern);
  const accept = 1 << (m - 1);
  let pos = 0;

  while (pos <= n - m) {
    let j = m - 1;
    let last = m;
    let d = ~0 >>> (BITS - m); // all 1s in lower m bits

    while (d !== 0) {
      const code = text.charCodeAt(pos + j);
      d &= masks.get(code) ?? 0;
      j--;
      if (d & accept) {
        if (j < 0) return pos;
        last = j + 1;
      }
      d <<= 1;
    }
    pos += last;
  }
  return -1;
}

/** Find all occurrences of pattern in text. */
export function bndmSearchAll(text: string, pattern: string): number[] {
  const results: number[] = [];
  const n = text.length;
  const m = pattern.length;
  if (m === 0) return [0];
  if (m > BITS) {
    // fallback for long patterns
    let i = 0;
    while (i <= n - m) {
      const pos = fallbackSearch(text.slice(i), pattern);
      if (pos === -1) break;
      results.push(i + pos);
      i += i + pos + 1;
    }
    return results;
  }

  const masks = buildMasks(pattern);
  const accept = 1 << (m - 1);
  let pos = 0;

  while (pos <= n - m) {
    let j = m - 1;
    let last = m;
    let d = ~0 >>> (BITS - m);

    while (d !== 0) {
      const code = text.charCodeAt(pos + j);
      d &= masks.get(code) ?? 0;
      j--;
      if (d & accept) {
        if (j < 0) {
          results.push(pos);
          break;
        }
        last = j + 1;
      }
      d <<= 1;
    }
    pos += last;
  }
  return results;
}

function fallbackSearch(text: string, pattern: string): number {
  return text.indexOf(pattern);
}
