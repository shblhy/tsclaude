/**
 * Booth's Algorithm - Lexicographically Smallest String Rotation
 *
 * Finds the starting index of the lexicographically smallest rotation
 * of a string in O(n) time using the failure function technique.
 *
 * Applications: string normalization, necklace equivalence
 */

/**
 * Returns the starting index of the lexicographically smallest rotation.
 * The smallest rotation starting at index i means s[i..n-1] + s[0..i-1].
 */
export function boothSmallestRotation(s: string): number {
  const n = s.length;
  if (n === 0) return 0;

  // Double the string to handle rotations
  const ss = s + s;
  const len = ss.length;

  // failure function array (like KMP)
  const f = new Array<number>(len).fill(-1);
  let k = 0; // current best starting index

  for (let j = 1; j < len; j++) {
    const sj = ss[j];
    let i = f[j - 1 - k];

    while (i !== -1 && sj !== ss[k + i + 1]) {
      if (sj < ss[k + i + 1]) {
        k = j - i - 1;
      }
      i = f[i];
    }

    if (sj !== ss[k + i + 1]) {
      if (sj < ss[k]) {
        k = j;
      }
      f[j - k] = -1;
    } else {
      f[j - k] = i + 1;
    }
  }

  return k;
}

/**
 * Returns the lexicographically smallest rotation of the string.
 */
export function smallestRotation(s: string): string {
  if (s.length === 0) return s;
  const idx = boothSmallestRotation(s);
  return s.slice(idx) + s.slice(0, idx);
}

/**
 * Checks if two strings are rotations of each other and returns
 * true if they have the same canonical (smallest) form.
 */
export function areRotationEquivalent(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return smallestRotation(a) === smallestRotation(b);
}
