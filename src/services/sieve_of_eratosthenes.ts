export function sieve(n: number): number[] {
  if (n < 2) return [];
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let i = 2; i * i <= n; i++) {
    if (isPrime[i]) { for (let j = i*i; j <= n; j += i) isPrime[j] = false; }
  }
  return isPrime.reduce((acc: number[], v, i) => (v ? [...acc, i] : acc), []);
}
