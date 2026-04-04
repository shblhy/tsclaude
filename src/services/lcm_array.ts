// LCM array utilities: gcd/lcm via Euclidean algorithm, array LCM, range LCM

export function gcd(a: number, b: number): number {
  while (b !== 0) { [a, b] = [b, a % b]; }
  return a;
}

export function lcm(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : (a / gcd(a, b)) * b;
}

export function lcmArray(arr: number[]): number {
  return arr.reduce((acc, v) => lcm(acc, v), 1);
}

/** LCM of all integers from lo to hi (inclusive) */
export function lcmRange(lo: number, hi: number): number {
  let result = 1;
  for (let i = lo; i <= hi; i++) result = lcm(result, i);
  return result;
}
