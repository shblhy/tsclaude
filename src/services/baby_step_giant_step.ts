// Baby-step Giant-step (BSGS) algorithm for discrete logarithm
// Finds x in [0, p-1) such that g^x ≡ h (mod p)
// Time: O(sqrt(p)), Space: O(sqrt(p))

function powMod(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

function modInverse(a: bigint, p: bigint): bigint {
  return powMod(a, p - 2n, p);
}

/**
 * Solve g^x ≡ h (mod p) for prime p using baby-step giant-step.
 * Returns x in [0, p) or null if no solution.
 */
export function babyStepGiantStep(
  g: number,
  h: number,
  p: number
): number | null {
  const G = BigInt(g);
  const H = BigInt(h);
  const P = BigInt(p);

  if (H === 0n) return null; // 0 can never be g^x mod prime

  const m = Math.ceil(Math.sqrt(p));
  const M = BigInt(m);

  // Baby steps: table[g^j mod p] = j for j in [0, m)
  const table = new Map<bigint, number>();
  let gj = 1n;
  for (let j = 0; j < m; j++) {
    table.set(gj, j);
    gj = (gj * G) % P;
  }

  // Giant steps: find i such that g^(i*m) * h^{-1} ≡ g^j (mod p)
  // => g^(im+j) = h
  const gM = powMod(G, M, P);
  let gamma = H;
  for (let i = 0; i <= m; i++) {
    const j = table.get(gamma);
    if (j !== undefined) {
      const x = i * m + j;
      // Verify (handle x=0 specially since g^0=1)
      if (powMod(G, BigInt(x), P) === H) return x;
    }
    gamma = (gamma * gM) % P;
  }
  return null;
}

/**
 * General BSGS: solve g^x ≡ h (mod n) for any modulus.
 * Works best when n is prime and gcd(g,n)=1.
 */
export function discreteLogBSGS(
  g: number,
  h: number,
  n: number
): number | null {
  return babyStepGiantStep(g, h, n);
}
