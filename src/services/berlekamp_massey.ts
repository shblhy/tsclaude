// Berlekamp-Massey Algorithm
// Finds the shortest linear recurrence for a given sequence
// Returns coefficients c[] such that s[n] = sum(c[i] * s[n-1-i])

export function berlekampMassey(s: number[]): number[] {
  const n = s.length;
  if (n === 0) return [];

  // LFSR-based implementation
  let C: number[] = [1]; // current LFSR polynomial
  let B: number[] = [1]; // previous LFSR polynomial
  let L = 0;             // current LFSR length
  let m = 1;             // steps since last update
  let b = 1;             // previous discrepancy

  for (let i = 0; i < n; i++) {
    // Compute discrepancy d
    let d = s[i];
    for (let j = 1; j <= L; j++) {
      d += C[j] * s[i - j];
    }
    d = round(d);

    if (Math.abs(d) < 1e-9) {
      m++;
    } else if (2 * L <= i) {
      const T = C.slice();
      const coeff = -d / b;
      // C = C - (d/b) * x^m * B
      while (C.length < B.length + m) C.push(0);
      for (let j = 0; j < B.length; j++) {
        C[j + m] = round(C[j + m] + coeff * B[j]);
      }
      L = i + 1 - L;
      B = T;
      b = d;
      m = 1;
    } else {
      const coeff = -d / b;
      while (C.length < B.length + m) C.push(0);
      for (let j = 0; j < B.length; j++) {
        C[j + m] = round(C[j + m] + coeff * B[j]);
      }
      m++;
    }
  }

  // C is the characteristic polynomial, extract recurrence coefficients
  // C[0]=1, C[1..L] are the polynomial coefficients
  // s[n] = -C[1]*s[n-1] - C[2]*s[n-2] - ...
  const rec: number[] = [];
  for (let i = 1; i < C.length; i++) {
    rec.push(round(-C[i]));
  }
  return rec;
}

function round(x: number): number {
  return Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x;
}

// Given sequence and its recurrence, predict the next element
export function linearRecurrenceNext(seq: number[], rec: number[]): number {
  const n = seq.length;
  let next = 0;
  for (let i = 0; i < rec.length; i++) {
    next += rec[i] * seq[n - 1 - i];
  }
  return Math.round(next);
}
