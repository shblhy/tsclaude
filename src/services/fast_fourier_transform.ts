// Fast Fourier Transform (FFT): O(n log n) polynomial multiplication

type Complex = [number, number]; // [real, imag]

function cmul(a: Complex, b: Complex): Complex {
  return [a[0]*b[0] - a[1]*b[1], a[0]*b[1] + a[1]*b[0]];
}

function cadd(a: Complex, b: Complex): Complex {
  return [a[0]+b[0], a[1]+b[1]];
}

function csub(a: Complex, b: Complex): Complex {
  return [a[0]-b[0], a[1]-b[1]];
}

export function fft(a: Complex[], invert: boolean): void {
  const n = a.length;
  // Bit-reversal permutation
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [a[i], a[j]] = [a[j], a[i]];
  }
  // FFT butterfly
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * Math.PI / len * (invert ? -1 : 1);
    const wlen: Complex = [Math.cos(ang), Math.sin(ang)];
    for (let i = 0; i < n; i += len) {
      let w: Complex = [1, 0];
      for (let j = 0; j < len / 2; j++) {
        const u = a[i + j];
        const v = cmul(a[i + j + len / 2], w);
        a[i + j] = cadd(u, v);
        a[i + j + len / 2] = csub(u, v);
        w = cmul(w, wlen);
      }
    }
  }
  if (invert) {
    for (let i = 0; i < n; i++) {
      a[i] = [a[i][0] / n, a[i][1] / n];
    }
  }
}

export function ifft(a: Complex[]): void {
  fft(a, true);
}

export function polynomialMultiply(a: number[], b: number[]): number[] {
  const result_size = a.length + b.length - 1;
  let n = 1;
  while (n < result_size) n <<= 1;

  const fa: Complex[] = Array.from({ length: n }, (_, i) => [a[i] ?? 0, 0]);
  const fb: Complex[] = Array.from({ length: n }, (_, i) => [b[i] ?? 0, 0]);

  fft(fa, false);
  fft(fb, false);

  for (let i = 0; i < n; i++) fa[i] = cmul(fa[i], fb[i]);

  fft(fa, true);

  return Array.from({ length: result_size }, (_, i) => Math.round(fa[i][0] * 1e6) / 1e6);
}
