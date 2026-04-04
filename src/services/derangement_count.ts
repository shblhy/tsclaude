/**
 * Derangement Count (Subfactorial)
 *
 * D(n) = !n counts the number of permutations of n elements where no element
 * appears in its original position.
 *
 * Recurrence: D(0)=1, D(1)=0
 *   D(n) = (n-1) * (D(n-1) + D(n-2))  for n >= 2
 *
 * Closed form: D(n) = n! * sum_{k=0}^{n} (-1)^k / k!
 */

/** Returns the n-th derangement number as a BigInt. */
export function derangement(n: number): bigint {
  if (n < 0) throw new RangeError("n must be non-negative");
  if (n === 0) return 1n;
  if (n === 1) return 0n;
  let prev2 = 1n; // D(0)
  let prev1 = 0n; // D(1)
  for (let i = 2; i <= n; i++) {
    const curr = BigInt(i - 1) * (prev1 + prev2);
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}

/** Alias: subfactorial is another name for derangement. */
export const subfactorial = derangement;

/** Returns D(n) modulo mod. */
export function derangementMod(n: number, mod: bigint): bigint {
  if (n < 0) throw new RangeError("n must be non-negative");
  if (n === 0) return 1n % mod;
  if (n === 1) return 0n;
  let prev2 = 1n % mod;
  let prev1 = 0n;
  for (let i = 2; i <= n; i++) {
    const curr = (BigInt(i - 1) * ((prev1 + prev2) % mod)) % mod;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}
