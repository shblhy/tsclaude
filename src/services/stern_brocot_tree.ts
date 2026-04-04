/**
 * Stern-Brocot Tree and Farey Sequence
 *
 * The Stern-Brocot tree is an infinite binary tree of all positive rational
 * numbers in reduced form. Each rational p/q appears exactly once.
 * Used for: best rational approximations, fractions, game theory.
 */

export interface Fraction {
  p: number;
  q: number;
}

/**
 * Search the Stern-Brocot tree for fraction p/q.
 * Returns the fraction itself (validates it's in reduced form).
 */
export function sternBrocotSearch(p: number, q: number): Fraction {
  let lo: Fraction = { p: 0, q: 1 };
  let hi: Fraction = { p: 1, q: 0 }; // represents infinity

  while (true) {
    const mp = lo.p + hi.p;
    const mq = lo.q + hi.q;
    if (p * mq === q * mp) return { p: mp, q: mq };
    if (p * mq < q * mp) hi = { p: mp, q: mq };
    else lo = { p: mp, q: mq };
  }
}

/**
 * Returns the path in the Stern-Brocot tree to reach p/q.
 * 'L' = go left (mediant is too big), 'R' = go right.
 */
export function sternBrocotRank(p: number, q: number): string[] {
  const path: string[] = [];
  let lo: Fraction = { p: 0, q: 1 };
  let hi: Fraction = { p: 1, q: 0 };

  while (true) {
    const mp = lo.p + hi.p;
    const mq = lo.q + hi.q;
    if (p * mq === q * mp) break;
    if (p * mq < q * mp) {
      path.push("L");
      hi = { p: mp, q: mq };
    } else {
      path.push("R");
      lo = { p: mp, q: mq };
    }
  }
  return path;
}

/**
 * Generate the Farey sequence F_n: all fractions 0/1 <= p/q <= 1/1
 * with q <= n, in ascending order.
 */
export function farey(n: number): Fraction[] {
  const seq: Fraction[] = [{ p: 0, q: 1 }];
  let a = 0,
    b = 1,
    c = 1,
    d = n;

  while (c <= n) {
    const k = Math.floor((n + b) / d);
    const nc = k * c - a;
    const nd = k * d - b;
    a = c;
    b = d;
    c = nc;
    d = nd;
    seq.push({ p: a, q: b });
  }
  return seq;
}

/**
 * Best rational approximation to x with denominator <= maxDen,
 * using the Stern-Brocot tree / continued fraction method.
 */
export function rationalApprox(x: number, maxDen: number): Fraction {
  let lo: Fraction = { p: Math.floor(x), q: 1 };
  let hi: Fraction = { p: Math.floor(x) + 1, q: 1 };

  // Handle integer case
  if (x === lo.p) return lo;

  let best: Fraction = lo;
  let bestErr = Math.abs(x - lo.p / lo.q);

  // Start from fractional part search in [0,1] then shift
  const frac = x - Math.floor(x);
  let a: Fraction = { p: 0, q: 1 };
  let b: Fraction = { p: 1, q: 1 };

  while (true) {
    const mp = a.p + b.p;
    const mq = a.q + b.q;
    if (mq > maxDen) break;

    const mVal = mp / mq;
    const err = Math.abs(frac - mVal);
    if (err < bestErr) {
      bestErr = err;
      best = { p: Math.floor(x) * mq + mp, q: mq };
    }

    if (frac < mVal) b = { p: mp, q: mq };
    else if (frac > mVal) a = { p: mp, q: mq };
    else {
      best = { p: Math.floor(x) * mq + mp, q: mq };
      break;
    }
  }

  // Also check a and b endpoints
  for (const cand of [a, b]) {
    if (cand.q <= maxDen) {
      const err = Math.abs(frac - cand.p / cand.q);
      if (err < bestErr) {
        bestErr = err;
        best = { p: Math.floor(x) * cand.q + cand.p, q: cand.q };
      }
    }
  }

  return best;
}
