/**
 * Bell Numbers
 *
 * B(n) counts the number of partitions of a set with n elements.
 * Computed via the Bell triangle (Aitken's array):
 *   - First element of each row = last element of previous row.
 *   - Each subsequent element = sum of the previous element and the element
 *     directly above it.
 * The first element of each row equals B(n).
 */

/** Returns the n-th Bell number as a BigInt. */
export function bell(n: number): bigint {
  if (n < 0) throw new RangeError("n must be non-negative");
  let row: bigint[] = [1n];
  for (let i = 1; i <= n; i++) {
    const next: bigint[] = [row[row.length - 1]];
    for (let j = 0; j < row.length; j++) {
      next.push(next[j] + row[j]);
    }
    row = next;
  }
  return row[0];
}

/**
 * Returns the first `rows` rows of the Bell triangle.
 * Row i has i+1 elements; the first element equals B(i).
 */
export function bellTriangle(rows: number): bigint[][] {
  const result: bigint[][] = [];
  let row: bigint[] = [1n];
  for (let i = 0; i < rows; i++) {
    result.push([...row]);
    const next: bigint[] = [row[row.length - 1]];
    for (let j = 0; j < row.length; j++) next.push(next[j] + row[j]);
    row = next;
  }
  return result;
}

/** Returns the n-th Bell number modulo mod. */
export function bellMod(n: number, mod: bigint): bigint {
  if (n < 0) throw new RangeError("n must be non-negative");
  let row: bigint[] = [1n % mod];
  for (let i = 1; i <= n; i++) {
    const next: bigint[] = [row[row.length - 1] % mod];
    for (let j = 0; j < row.length; j++) {
      next.push((next[j] + row[j]) % mod);
    }
    row = next;
  }
  return row[0];
}
