/**
 * Berlekamp-Massey Algorithm - finds the shortest linear recurrence
 * (LFSR) that generates a given sequence.
 * Returns coefficients [c1, c2, ..., cL] such that
 * s[n] = c1*s[n-1] + c2*s[n-2] + ... + cL*s[n-L]
 */

export function berlekampMassey(seq: number[]): number[] {
  const n = seq.length;
  if (n === 0) return [];

  let C: number[] = [1]; // current connection polynomial
  let B: number[] = [1]; // previous connection polynomial
  let L = 0;
  let m = 1;
  let b = 1;

  for (let i = 0; i < n; i++) {
    // Compute discrepancy
    let d = seq[i];
    for (let j = 1; j < C.length; j++) {
      d += C[j] * seq[i - j];
    }

    if (d === 0) {
      m++;
    } else if (2 * L <= i) {
      const T = [...C];
      const coeff = d / b;
      // C = C - coeff * x^m * B
      while (C.length < B.length + m) C.push(0);
      for (let j = m; j < B.length + m; j++) {
        C[j] -= coeff * B[j - m];
      }
      L = i + 1 - L;
      B = T;
      b = d;
      m = 1;
    } else {
      const coeff = d / b;
      while (C.length < B.length + m) C.push(0);
      for (let j = m; j < B.length + m; j++) {
        C[j] -= coeff * B[j - m];
      }
      m++;
    }
  }

  // Convert from connection polynomial to recurrence coefficients
  // C[0]=1, C[1..L] are negated coefficients
  const result: number[] = [];
  for (let i = 1; i < C.length; i++) {
    result.push(-C[i]);
  }
  return result;
}

/**
 * Extend a sequence using the LFSR recurrence.
 */
export function extendSequence(seq: number[], lfsr: number[], count: number): number[] {
  const s = [...seq];
  const L = lfsr.length;
  for (let i = 0; i < count; i++) {
    let next = 0;
    for (let j = 0; j < L; j++) {
      next += lfsr[j] * s[s.length - 1 - j];
    }
    s.push(next);
  }
  return s.slice(seq.length);
}
