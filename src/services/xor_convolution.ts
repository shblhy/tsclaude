// XOR/OR/AND Convolution via Fast Walsh-Hadamard Transform
// XOR conv: result[k] = sum_{i^j=k} a[i]*b[j]
// OR conv: result[k] = sum_{i|j=k} a[i]*b[j]
// AND conv: result[k] = sum_{i&j=k} a[i]*b[j]

/** Fast Walsh-Hadamard Transform (in-place, XOR variant) */
export function fwht(a: number[]): number[] {
  const n = a.length;
  for (let len = 1; len < n; len <<= 1) {
    for (let i = 0; i < n; i += len << 1) {
      for (let j = 0; j < len; j++) {
        const u = a[i + j];
        const v = a[i + j + len];
        a[i + j] = u + v;
        a[i + j + len] = u - v;
      }
    }
  }
  return a;
}

function fwhtOr(a: number[], invert: boolean): number[] {
  const n = a.length;
  for (let len = 1; len < n; len <<= 1) {
    for (let i = 0; i < n; i += len << 1) {
      for (let j = 0; j < len; j++) {
        if (!invert) {
          a[i + j + len] += a[i + j];
        } else {
          a[i + j + len] -= a[i + j];
        }
      }
    }
  }
  return a;
}

function fwhtAnd(a: number[], invert: boolean): number[] {
  const n = a.length;
  for (let len = 1; len < n; len <<= 1) {
    for (let i = 0; i < n; i += len << 1) {
      for (let j = 0; j < len; j++) {
        if (!invert) {
          a[i + j] += a[i + j + len];
        } else {
          a[i + j] -= a[i + j + len];
        }
      }
    }
  }
  return a;
}

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

function pad(a: number[], n: number): number[] {
  return [...a, ...new Array(n - a.length).fill(0)];
}

/** XOR convolution: result[k] = sum_{i XOR j = k} a[i]*b[j] */
export function xorConvolve(a: number[], b: number[]): number[] {
  const n = nextPow2(Math.max(a.length, b.length));
  const fa = fwht(pad(a, n));
  const fb = fwht(pad(b, n));
  const fc = fa.map((v, i) => v * fb[i]);
  fwht(fc);
  return fc.map(v => v / n);
}

/** OR convolution (subset sum zeta/Mobius): result[k] = sum_{i OR j = k} a[i]*b[j] */
export function orConvolve(a: number[], b: number[]): number[] {
  const n = nextPow2(Math.max(a.length, b.length));
  const fa = fwhtOr(pad(a, n), false);
  const fb = fwhtOr(pad(b, n), false);
  const fc = fa.map((v, i) => v * fb[i]);
  fwhtOr(fc, true);
  return fc;
}

/** AND convolution (superset sum): result[k] = sum_{i AND j = k} a[i]*b[j] */
export function andConvolve(a: number[], b: number[]): number[] {
  const n = nextPow2(Math.max(a.length, b.length));
  const fa = fwhtAnd(pad(a, n), false);
  const fb = fwhtAnd(pad(b, n), false);
  const fc = fa.map((v, i) => v * fb[i]);
  fwhtAnd(fc, true);
  return fc;
}
