// Bit manipulation tricks: common bit operations for competitive programming

/** Count set bits (popcount) */
export function popcount(n: number): number {
  n = n >>> 0;
  n -= (n >> 1) & 0x55555555;
  n = (n & 0x33333333) + ((n >> 2) & 0x33333333);
  n = (n + (n >> 4)) & 0x0f0f0f0f;
  return (n * 0x01010101) >>> 24;
}

/** Count trailing zeros */
export function ctz(n: number): number {
  if (n === 0) return 32;
  return 31 - Math.clz32(n & -n);
}

/** Count leading zeros */
export function clz(n: number): number {
  if (n === 0) return 32;
  return Math.clz32(n >>> 0);
}

/** Lowest set bit (isolate rightmost 1) */
export function lowbit(n: number): number {
  return n & -n;
}

/** Highest set bit value */
export function highbit(n: number): number {
  if (n <= 0) return 0;
  return 1 << (31 - Math.clz32(n >>> 0));
}

/** Check if n is a power of 2 */
export function isPow2(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

/** Next power of 2 >= n */
export function nextPow2(n: number): number {
  if (n <= 1) return 1;
  return 1 << (32 - Math.clz32(n - 1));
}

/** Reverse bits of a 32-bit integer */
export function reverseBits(n: number): number {
  n = n >>> 0;
  n = ((n & 0xffff0000) >>> 16) | ((n & 0x0000ffff) << 16);
  n = ((n & 0xff00ff00) >>> 8) | ((n & 0x00ff00ff) << 8);
  n = ((n & 0xf0f0f0f0) >>> 4) | ((n & 0x0f0f0f0f) << 4);
  n = ((n & 0xcccccccc) >>> 2) | ((n & 0x33333333) << 2);
  n = ((n & 0xaaaaaaaa) >>> 1) | ((n & 0x55555555) << 1);
  return n >>> 0;
}

/** Enumerate all subsets of a bitmask */
export function subsets(mask: number): number[] {
  const result: number[] = [];
  for (let s = mask; s > 0; s = (s - 1) & mask) {
    result.push(s);
  }
  result.push(0);
  return result;
}

/** Swap two bits at positions i and j */
export function swapBits(n: number, i: number, j: number): number {
  if (((n >> i) & 1) !== ((n >> j) & 1)) {
    n ^= (1 << i) | (1 << j);
  }
  return n;
}

/** Parity of a number (XOR of all bits) */
export function parity(n: number): number {
  n = n >>> 0;
  n ^= n >> 16;
  n ^= n >> 8;
  n ^= n >> 4;
  n ^= n >> 2;
  n ^= n >> 1;
  return n & 1;
}

/** GCD using binary (Stein's) algorithm */
export function binaryGCD(a: number, b: number): number {
  if (a === 0) return b;
  if (b === 0) return a;
  const shift = ctz(a | b);
  a >>= ctz(a);
  do {
    b >>= ctz(b);
    if (a > b) { const t = a; a = b; b = t; }
    b -= a;
  } while (b !== 0);
  return a << shift;
}
