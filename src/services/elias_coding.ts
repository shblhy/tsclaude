/**
 * EliasCoding - Elias gamma and delta universal codes for positive integers.
 * Elias gamma: optimal for small integers, O(2*floor(log2(n))+1) bits.
 * Elias delta: more efficient for larger integers, O(log2(n) + 2*log2(log2(n))) bits.
 */

/** Elias gamma encode positive integer n >= 1 */
export function eliasGammaEncode(n: number): string {
  if (n < 1) throw new Error('n must be >= 1');
  const k = Math.floor(Math.log2(n));
  const zeros = '0'.repeat(k);
  const binary = (n >>> 0).toString(2); // binary representation
  return zeros + binary;
}

/** Elias gamma decode bit string to positive integer */
export function eliasGammaDecode(bits: string): number {
  let i = 0;
  while (i < bits.length && bits[i] === '0') i++;
  const k = i;
  const binary = bits.slice(k, k + k + 1);
  return parseInt(binary, 2);
}

/** Elias delta encode positive integer n >= 1 */
export function eliasDeltaEncode(n: number): string {
  if (n < 1) throw new Error('n must be >= 1');
  const k = Math.floor(Math.log2(n));
  const kPlusOne = k + 1;
  // Encode k+1 using Elias gamma
  const gammaK1 = eliasGammaEncode(kPlusOne);
  // Append last k bits of n (without leading 1)
  if (k === 0) return gammaK1; // n=1: just encode k+1=1
  const lastKBits = (n >>> 0).toString(2).slice(1); // remove leading 1
  return gammaK1 + lastKBits;
}

/** Elias delta decode bit string to positive integer */
export function eliasDeltaDecode(bits: string): number {
  // Read Elias gamma code for k+1
  let i = 0;
  while (i < bits.length && bits[i] === '0') i++;
  const zeros = i;
  const gammaEnd = zeros + zeros + 1;
  const kPlusOne = parseInt(bits.slice(zeros, gammaEnd), 2);
  const k = kPlusOne - 1;
  if (k === 0) return 1;
  // Read k remaining bits
  const remaining = bits.slice(gammaEnd, gammaEnd + k);
  return parseInt('1' + remaining, 2);
}
