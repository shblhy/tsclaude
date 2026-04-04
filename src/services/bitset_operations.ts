/**
 * BitsetOperations 位集合高级操作
 * - 提供常用位操作工具函数
 * - 包括最低有效位、最高有效位、位反转等
 */

export function lowestSetBit(n: number): number {
  return n & (-n);
}

export function highestSetBit(n: number): number {
  if (n === 0) return 0;
  let bit = 1;
  while (bit <= n) bit <<= 1;
  return bit >> 1;
}

export function countTrailingZeros(n: number): number {
  if (n === 0) return 32;
  let count = 0;
  while ((n & 1) === 0) { n >>= 1; count++; }
  return count;
}

export function countLeadingZeros(n: number): number {
  if (n === 0) return 32;
  let count = 0;
  while ((n & 0x80000000) === 0) { n <<= 1; count++; }
  return count;
}

export function reverseBits(n: number): number {
  n = ((n & 0xAAAAAAAA) >>> 1) | ((n & 0x55555555) << 1);
  n = ((n & 0xCCCCCCCC) >>> 2) | ((n & 0x33333333) << 2);
  n = ((n & 0xF0F0F0F0) >>> 4) | ((n & 0x0F0F0F0F) << 4);
  n = ((n & 0xFF00FF00) >>> 8) | ((n & 0x00FF00FF) << 8);
  return ((n >>> 16) | (n << 16)) >>> 0;
}

export function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

export function nextPowerOfTwo(n: number): number {
  if (n <= 0) return 1;
  n--;
  n |= n >> 1; n |= n >> 2; n |= n >> 4; n |= n >> 8; n |= n >> 16;
  return n + 1;
}

export function popcount(n: number): number {
  n = n - ((n >> 1) & 0x55555555);
  n = (n & 0x33333333) + ((n >> 2) & 0x33333333);
  return ((n + (n >> 4) & 0xF0F0F0F) * 0x1010101) >>> 24;
}
