/**
 * Burnside's Lemma - counts the number of distinct objects under
 * a group of symmetries. Used for counting necklaces, bracelets,
 * and other combinatorial objects up to symmetry.
 *
 * |X/G| = (1/|G|) * sum_{g in G} |Fix(g)|
 */

function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function bigPow(base: bigint, exp: bigint): bigint {
  let result = 1n;
  let b = base;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) result *= b;
    b *= b;
    e /= 2n;
  }
  return result;
}

/**
 * Apply Burnside's lemma given array of fixed point counts for each group element.
 */
export function burnsideLemma(fixedPoints: bigint[]): bigint {
  if (fixedPoints.length === 0) return 0n;
  const groupSize = BigInt(fixedPoints.length);
  const total = fixedPoints.reduce((sum, fp) => sum + fp, 0n);
  return total / groupSize;
}

/**
 * Count distinct necklaces of length n with k colors under rotation.
 * Uses Burnside's lemma with cyclic group C_n.
 * Fixed points for rotation by r = k^(gcd(n, r))
 */
export function countNecklaces(n: number, k: number): bigint {
  const N = BigInt(n);
  const K = BigInt(k);
  let total = 0n;
  for (let r = 0; r < n; r++) {
    const g = gcd(N, BigInt(r));
    total += bigPow(K, g);
  }
  return total / N;
}

/**
 * Count distinct bracelets (necklaces with reflection) of length n with k colors.
 * Uses dihedral group D_n.
 */
export function countBracelet(n: number, k: number): bigint {
  const N = BigInt(n);
  const K = BigInt(k);

  // Rotation contributions
  let total = 0n;
  for (let r = 0; r < n; r++) {
    const g = gcd(N, BigInt(r));
    total += bigPow(K, g);
  }

  // Reflection contributions
  if (n % 2 === 1) {
    // n odd: n reflections each fixing k^((n+1)/2) colorings
    total += N * bigPow(K, (N + 1n) / 2n);
  } else {
    // n even: n/2 reflections through vertices, n/2 through edges
    total += (N / 2n) * bigPow(K, N / 2n + 1n);
    total += (N / 2n) * bigPow(K, N / 2n);
  }

  return total / (2n * N);
}
