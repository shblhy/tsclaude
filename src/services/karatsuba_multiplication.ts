/**
 * Karatsuba Multiplication Algorithm
 * Reduces O(n^2) classic multiplication to O(n^log2(3)) ≈ O(n^1.585)
 * using divide-and-conquer: split numbers into halves and compute
 * only 3 recursive multiplications instead of 4.
 */

export function karatsuba(x: number, y: number): number {
  if (x < 10 || y < 10) return x * y;

  const digits = Math.max(String(Math.abs(x)).length, String(Math.abs(y)).length);
  const half = Math.floor(digits / 2);
  const base = Math.pow(10, half);

  const a = Math.floor(x / base);
  const b = x % base;
  const c = Math.floor(y / base);
  const d = y % base;

  const ac = karatsuba(a, c);
  const bd = karatsuba(b, d);
  const abcd = karatsuba(a + b, c + d) - ac - bd;

  return ac * base * base + abcd * base + bd;
}

export function karatsubaLarge(x: bigint, y: bigint): bigint {
  if (x < 10n || y < 10n) return x * y;

  const xStr = x.toString();
  const yStr = y.toString();
  const digits = BigInt(Math.max(xStr.length, yStr.length));
  const half = digits / 2n;
  const base = 10n ** half;

  const a = x / base;
  const b = x % base;
  const c = y / base;
  const d = y % base;

  const ac = karatsubaLarge(a, c);
  const bd = karatsubaLarge(b, d);
  const abcd = karatsubaLarge(a + b, c + d) - ac - bd;

  return ac * base * base + abcd * base + bd;
}
