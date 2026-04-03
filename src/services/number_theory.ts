/**
 * NumberTheory - 数论工具集
 *
 * 提供常用的数论算法：GCD、LCM、质数筛、模幂运算、扩展欧几里得等。
 */

/** 最大公约数（欧几里得算法） */
export function gcd(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return Math.abs(a);
}

/** 最小公倍数 */
export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

/** 判断是否为质数 */
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

/** 埃拉托色尼筛法（返回 <= n 的所有质数） */
export function sieve(n: number): number[] {
  const composite = new Uint8Array(n + 1);
  const primes: number[] = [];

  for (let i = 2; i <= n; i++) {
    if (!composite[i]) {
      primes.push(i);
      for (let j = i * 2; j <= n; j += i) {
        composite[j] = 1;
      }
    }
  }
  return primes;
}

/** 质因数分解 */
export function primeFactors(n: number): number[] {
  const factors: number[] = [];
  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) {
      factors.push(d);
      n = Math.floor(n / d);
    }
    d++;
  }
  if (n > 1) factors.push(n);
  return factors;
}

/** 快速模幂：(base^exp) mod m */
export function modPow(base: number, exp: number, m: number): number {
  let result = 1;
  base = base % m;
  while (exp > 0) {
    if (exp % 2 === 1) result = (result * base) % m;
    exp = Math.floor(exp / 2);
    base = (base * base) % m;
  }
  return result;
}

/** 欧拉函数 φ(n)：小于 n 且与 n 互质的正整数个数 */
export function eulerTotient(n: number): number {
  let result = n;
  for (let p = 2; p * p <= n; p++) {
    if (n % p === 0) {
      while (n % p === 0) n = Math.floor(n / p);
      result -= Math.floor(result / p);
    }
  }
  if (n > 1) result -= Math.floor(result / n);
  return result;
}
