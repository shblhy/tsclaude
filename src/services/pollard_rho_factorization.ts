function gcd(a: number, b: number): number {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function pollardRho(n: number): number {
  if (n % 2 === 0) return 2;
  let x = 2, y = 2, c = 1, d = 1;
  while (d === 1) {
    x = (x * x + c) % n;
    y = (y * y + c) % n;
    y = (y * y + c) % n;
    d = gcd(Math.abs(x - y), n);
  }
  if (d !== n) return d;
  // retry with different c
  c = 2; x = 2; y = 2; d = 1;
  while (d === 1) {
    x = (x * x + c) % n;
    y = (y * y + c) % n;
    y = (y * y + c) % n;
    d = gcd(Math.abs(x - y), n);
  }
  return d !== n ? d : 3;
}

export function factorize(n: number): number[] {
  if (n <= 1) return [];
  if (isPrime(n)) return [n];
  const factor = pollardRho(n);
  return [...factorize(factor), ...factorize(n / factor)];
}
