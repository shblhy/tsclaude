/**
 * Bluestein FFT (Chirp-Z Transform)
 * Computes DFT of arbitrary-length sequences using the Bluestein algorithm,
 * which reduces DFT of length N to a convolution of length >= 2N-1 (power of 2).
 * Time complexity: O(N log N) for any N.
 */

export interface Complex {
  re: number;
  im: number;
}

function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

function mul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

function conj(a: Complex): Complex {
  return { re: a.re, im: -a.im };
}

/** Radix-2 Cooley-Tukey FFT (requires power-of-2 length) */
function fftPow2(x: Complex[], invert: boolean): Complex[] {
  const n = x.length;
  if (n === 1) return [x[0]];

  // Bit-reversal permutation
  const result = [...x];
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [result[i], result[j]] = [result[j], result[i]];
  }

  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI) / len * (invert ? -1 : 1);
    const wlen: Complex = { re: Math.cos(ang), im: Math.sin(ang) };
    for (let i = 0; i < n; i += len) {
      let w: Complex = { re: 1, im: 0 };
      for (let j = 0; j < len / 2; j++) {
        const u = result[i + j];
        const v = mul(result[i + j + len / 2], w);
        result[i + j] = add(u, v);
        result[i + j + len / 2] = { re: u.re - v.re, im: u.im - v.im };
        w = mul(w, wlen);
      }
    }
  }

  if (invert) {
    for (const c of result) {
      c.re /= n;
      c.im /= n;
    }
  }
  return result;
}

/** Compute Bluestein chirp factors: w[n] = exp(i * pi * n^2 / N) */
function chirp(N: number): Complex[] {
  const w: Complex[] = new Array(N);
  for (let n = 0; n < N; n++) {
    const ang = (Math.PI * n * n) / N;
    w[n] = { re: Math.cos(ang), im: Math.sin(ang) };
  }
  return w;
}

/**
 * Bluestein DFT of arbitrary length N.
 * X[k] = sum_{n=0}^{N-1} x[n] * exp(-2*pi*i*n*k/N)
 */
export function bluesteinFFT(x: Complex[]): Complex[] {
  const N = x.length;
  if (N === 1) return [{ ...x[0] }];

  // Find M = next power of 2 >= 2N-1
  let M = 1;
  while (M < 2 * N - 1) M <<= 1;

  const w = chirp(N);

  // a[n] = x[n] * conj(w[n])
  const a: Complex[] = new Array(M).fill(null).map(() => ({ re: 0, im: 0 }));
  for (let n = 0; n < N; n++) {
    a[n] = mul(x[n], conj(w[n]));
  }

  // b[n] = w[n] for n in [0,N-1], w[M-n] for n in [M-N+1, M-1]
  const b: Complex[] = new Array(M).fill(null).map(() => ({ re: 0, im: 0 }));
  for (let n = 0; n < N; n++) {
    b[n] = w[n];
    if (n > 0) b[M - n] = w[n];
  }

  // Convolve a and b via FFT
  const A = fftPow2(a, false);
  const B = fftPow2(b, false);
  const C = A.map((_, i) => mul(A[i], B[i]));
  const c = fftPow2(C, true);

  // X[k] = conj(w[k]) * c[k]
  const result: Complex[] = new Array(N);
  for (let k = 0; k < N; k++) {
    result[k] = mul(conj(w[k]), c[k]);
  }
  return result;
}

/**
 * Bluestein inverse DFT.
 * x[n] = (1/N) * sum_{k=0}^{N-1} X[k] * exp(2*pi*i*n*k/N)
 */
export function bluesteinIFFT(X: Complex[]): Complex[] {
  const N = X.length;
  // IDFT = conj(DFT(conj(X))) / N
  const Xconj = X.map(conj);
  const tmp = bluesteinFFT(Xconj);
  return tmp.map((c) => ({ re: conj(c).re / N, im: conj(c).im / N }));
}
