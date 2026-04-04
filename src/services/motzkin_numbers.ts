/**
 * Motzkin Numbers
 *
 * The n-th Motzkin number counts the number of ways of drawing non-crossing
 * chords on a circle with n+1 points, equivalently the number of lattice paths
 * from (0,0) to (n,0) using steps (+1,0), (+1,+1), (+1,-1) that never go below
 * the x-axis.
 *
 * Recurrence: M(0)=1, M(1)=1
 *   M(n) = M(n-1) + sum_{k=0}^{n-2} M(k)*M(n-2-k)
 */

/** Returns the n-th Motzkin number as a BigInt. */
export function motzkin(n: number): bigint {
  if (n < 0) throw new RangeError("n must be non-negative");
  const m: bigint[] = [1n, 1n];
  for (let i = 2; i <= n; i++) {
    let conv = 0n;
    for (let k = 0; k <= i - 2; k++) conv += m[k] * m[i - 2 - k];
    m.push(m[i - 1] + conv);
  }
  return m[n];
}

/** Returns Motzkin numbers M(from), M(from+1), ..., M(to) inclusive. */
export function motzkinRange(from: number, to: number): bigint[] {
  if (from > to) return [];
  const all: bigint[] = [];
  for (let i = from; i <= to; i++) all.push(motzkin(i));
  return all;
}

/** Returns the n-th Motzkin number modulo mod (BigInt). */
export function motzkinMod(n: number, mod: bigint): bigint {
  if (n < 0) throw new RangeError("n must be non-negative");
  const m: bigint[] = [1n % mod, 1n % mod];
  for (let i = 2; i <= n; i++) {
    let conv = 0n;
    for (let k = 0; k <= i - 2; k++) conv = (conv + m[k] * m[i - 2 - k]) % mod;
    m.push((m[i - 1] + conv) % mod);
  }
  return m[n];
}
