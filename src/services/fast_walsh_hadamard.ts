// Fast Walsh-Hadamard Transform (FWHT) for XOR/AND/OR convolution
// Transforms arrays to allow element-wise product = convolution in original domain

/** In-place Walsh-Hadamard Transform (XOR basis) */
export function fwht(a: number[], inverse = false): void {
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
  if (inverse) {
    for (let i = 0; i < n; i++) a[i] /= n;
  }
}

/** XOR convolution: c[k] = sum of a[i]*b[j] where i XOR j = k */
export function xorConvolution(a: number[], b: number[]): number[] {
  const n = a.length;
  const fa = [...a];
  const fb = [...b];
  fwht(fa);
  fwht(fb);
  const fc = fa.map((v, i) => v * fb[i]);
  fwht(fc, true);
  return fc.map(Math.round);
}

/** In-place AND transform */
function andTransform(a: number[], inverse = false): void {
  const n = a.length;
  for (let len = 1; len < n; len <<= 1) {
    for (let i = 0; i < n; i += len << 1) {
      for (let j = 0; j < len; j++) {
        if (inverse) {
          a[i + j] -= a[i + j + len];
        } else {
          a[i + j] += a[i + j + len];
        }
      }
    }
  }
}

/** AND convolution: c[k] = sum of a[i]*b[j] where i AND j = k (subset sum convolution variant) */
export function andConvolution(a: number[], b: number[]): number[] {
  const fa = [...a];
  const fb = [...b];
  andTransform(fa);
  andTransform(fb);
  const fc = fa.map((v, i) => v * fb[i]);
  andTransform(fc, true);
  return fc.map(Math.round);
}

/** In-place OR transform (sum over subsets / SOS) */
function orTransform(a: number[], inverse = false): void {
  const n = a.length;
  for (let len = 1; len < n; len <<= 1) {
    for (let i = 0; i < n; i += len << 1) {
      for (let j = 0; j < len; j++) {
        if (inverse) {
          a[i + j + len] -= a[i + j];
        } else {
          a[i + j + len] += a[i + j];
        }
      }
    }
  }
}

/** OR convolution: c[k] = sum of a[i]*b[j] where i OR j = k */
export function orConvolution(a: number[], b: number[]): number[] {
  const fa = [...a];
  const fb = [...b];
  orTransform(fa);
  orTransform(fb);
  const fc = fa.map((v, i) => v * fb[i]);
  orTransform(fc, true);
  return fc.map(Math.round);
}
