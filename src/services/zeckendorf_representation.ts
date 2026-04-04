// Zeckendorf representation: unique sum of non-consecutive Fibonacci numbers

function fibsUpTo(n: number): number[] {
  const f = [1, 2];
  while (f[f.length - 1] <= n) f.push(f[f.length - 1] + f[f.length - 2]);
  return f.filter(x => x <= n);
}

export function zeckendorf(n: number): number[] {
  const fibs = fibsUpTo(n).reverse();
  const result: number[] = [];
  let remaining = n;
  for (const f of fibs) {
    if (f <= remaining) {
      result.push(f);
      remaining -= f;
    }
    if (remaining === 0) break;
  }
  return result;
}

export function fromZeckendorf(fibs: number[]): number {
  return fibs.reduce((a, b) => a + b, 0);
}
