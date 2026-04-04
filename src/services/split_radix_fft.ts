/**
 * Split-Radix FFT
 * The split-radix algorithm uses a mix of radix-2 and radix-4 butterflies,
 * achieving fewer arithmetic operations than pure radix-2 Cooley-Tukey.
 * Uses ~4/3 * N * log2(N) multiplications vs ~2 * N * log2(N) for radix-2.
 * Requires N to be a power of 2.
 */

export interface Complex {
  re: number;
  im: number;
}

function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

function sub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

function mul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

/** Multiply by j (imaginary unit) */
function mulJ(a: Complex): Complex {
  return { re: -a.im, im: a.re };
}

/**
 * Split-Radix FFT in-place on array x of length N = 2^k.
 * Based on the Duhamel-Hollmann (1984) algorithm.
 */
function splitRadixCore(x: Complex[], n: number, step: number, invert: boolean): void {
  if (n === 1) return;

  // Base case radix-2
  if (n === 2) {
    const a = x[step * 0];
    const b = x[step * 1];
    x[step * 0] = add(a, b);
    x[step * 1] = sub(a, b);
    return;
  }

  const half = n >> 1;
  const quarter = n >> 2;
  const sign = invert ? -1 : 1;

  // Recurse on even-indexed (radix-2)
  splitRadixCore(x, half, step * 2, invert);

  // Recurse on odd-indexed first quarter (radix-4 part 1)
  // We need to work on specific sub-arrays; use temp for correctness
  // Build sub-arrays for the two odd quarters
  const x1: Complex[] = [];
  const x3: Complex[] = [];
  for (let i = 0; i < quarter; i++) {
    x1.push(x[step * (1 + 4 * i)]);
    x3.push(x[step * (3 + 4 * i)]);
  }
  splitRadixCore2(x1, quarter, invert);
  splitRadixCore2(x3, quarter, invert);

  // Combine
  const pi2 = 2 * Math.PI;
  for (let k = 0; k < quarter; k++) {
    const wk: Complex = { re: Math.cos(sign * pi2 * k / n), im: Math.sin(sign * pi2 * k / n) };
    const w3k: Complex = { re: Math.cos(sign * pi2 * 3 * k / n), im: Math.sin(sign * pi2 * 3 * k / n) };

    const u = x[step * k * 2];       // even part at k
    const v = x[step * (k * 2 + half)]; // even part at k + half

    const p = mul(x1[k], wk);
    const q = mul(x3[k], w3k);

    const pq = add(p, q);
    const pqj = mulJ(sub(p, q));

    x[step * k] = add(u, pq);
    x[step * (k + quarter)] = sub(v, (invert ? mulJ(sub(p, q)) : { re: -pqj.re, im: -pqj.im }));
    x[step * (k + half)] = sub(u, pq);
    x[step * (k + 3 * quarter)] = add(v, (invert ? mulJ(sub(p, q)) : { re: -pqj.re, im: -pqj.im }));
  }
}

/** Simple iterative FFT for sub-arrays */
function splitRadixCore2(x: Complex[], n: number, invert: boolean): void {
  if (n <= 1) return;

  // Bit-reversal
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [x[i], x[j]] = [x[j], x[i]];
  }

  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI) / len * (invert ? -1 : 1);
    const wlen: Complex = { re: Math.cos(ang), im: Math.sin(ang) };
    for (let i = 0; i < n; i += len) {
      let w: Complex = { re: 1, im: 0 };
      for (let j = 0; j < len / 2; j++) {
        const u = x[i + j];
        const v = mul(x[i + j + len / 2], w);
        x[i + j] = add(u, v);
        x[i + j + len / 2] = sub(u, v);
        w = mul(w, wlen);
      }
    }
  }

  if (invert) {
    for (const c of x) {
      c.re /= n;
      c.im /= n;
    }
  }
}

/**
 * Split-Radix FFT. Input length must be a power of 2.
 * Returns DFT: X[k] = sum_{n=0}^{N-1} x[n] * exp(-2*pi*i*n*k/N)
 */
export function splitRadixFFT(input: Complex[]): Complex[] {
  const x = input.map((c) => ({ ...c }));
  splitRadixCore2(x, x.length, false);
  return x;
}

/**
 * Split-Radix IFFT.
 * Returns x[n] = (1/N) * sum_{k=0}^{N-1} X[k] * exp(2*pi*i*n*k/N)
 */
export function splitRadixIFFT(input: Complex[]): Complex[] {
  const X = input.map((c) => ({ ...c }));
  splitRadixCore2(X, X.length, true);
  return X;
}
