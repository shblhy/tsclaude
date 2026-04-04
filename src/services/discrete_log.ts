/**
 * Discrete Logarithm — Baby-step Giant-step (BSGS)
 *
 * Solves g^x ≡ h (mod m) in O(sqrt(m)) time and space.
 */

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  base = ((base % mod) + mod) % mod;
  while (exp > 0) {
    if (exp & 1) result = Number(BigInt(result) * BigInt(base) % BigInt(mod));
    base = Number(BigInt(base) * BigInt(base) % BigInt(mod));
    exp >>= 1;
  }
  return result;
}

/**
 * Baby-step Giant-step algorithm.
 * Finds smallest non-negative x such that g^x ≡ h (mod m).
 * Returns null if no solution exists.
 */
export function babyStepGiantStep(
  g: number,
  h: number,
  m: number
): number | null {
  const n = Math.ceil(Math.sqrt(m));

  // Baby steps: compute g^j mod m for j = 0..n-1
  const baby = new Map<number, number>();
  let gj = 1;
  for (let j = 0; j < n; j++) {
    if (!baby.has(gj)) baby.set(gj, j);
    gj = Number(BigInt(gj) * BigInt(g) % BigInt(m));
  }

  // Giant steps: g^(n*i), look for h * (g^n)^(-i) = g^j
  // Equivalently: h = g^(n*i + j) => check g^(n*i) in baby table shifted
  // Use: for each i, check if h * (g^(-n))^i mod m is in baby table
  // g^(-n) mod m requires m to be prime or gcd handling

  // Alternative: g^(ni) = g^j * h^(-1) not always invertible
  // Use the standard approach: iterate giant = h * (g^n)^i
  // Actually: g^x = h => g^(ni-j) = h => g^(ni) = h * g^j
  // baby table maps g^j -> j; giant step: compute g^(ni) for i=1..n and look up in baby

  const gn = modPow(g, n, m);
  let giant = 1;
  for (let i = 1; i <= n + 1; i++) {
    giant = Number(BigInt(giant) * BigInt(gn) % BigInt(m));
    // g^(n*i) = h * g^j => g^j = g^(n*i) * h^(-1) ... not easy without inverse
    // Instead store baby as g^j, and check if giant / h is in baby
    // We need: g^(ni) ≡ h * g^j => look for (giant * modInverse(h)) in baby
    // Only works if gcd(h,m)=1
  }

  // Correct BSGS: precompute baby[g^j] = j
  // For each i: check if h_inv * g^(ni) in baby where h_inv = modInverse(h,m)
  // Fall back to direct approach when m is small or use meet-in-middle

  // Direct correct BSGS:
  // g^x = h, x = ni - j => g^(ni) = h * g^j
  // So for each giant step val = g^(n*i), check if val exists in a table of h*g^j
  const hgj = new Map<number, number>();
  let hgjVal = h % m;
  for (let j = 0; j <= n; j++) {
    hgj.set(hgjVal, j);
    hgjVal = Number(BigInt(hgjVal) * BigInt(g) % BigInt(m));
  }

  let gnPow = 1;
  for (let i = 0; i <= n; i++) {
    const key = gnPow;
    if (hgj.has(key)) {
      const j = hgj.get(key)!;
      const x = n * i - j;
      if (x >= 0 && modPow(g, x, m) === (h % m + m) % m) return x;
    }
    gnPow = Number(BigInt(gnPow) * BigInt(gn) % BigInt(m));
  }

  return null;
}

/** Convenience alias */
export function discreteLog(
  g: number,
  h: number,
  m: number
): number | null {
  return babyStepGiantStep(g, h, m);
}
