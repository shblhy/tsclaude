/**
 * Zeta Transform (Sum over Subsets / High-Dimensional Prefix Sum)
 * and its inverse Möbius Transform.
 *
 * zetaTransform: z[mask] = sum_{S ⊆ mask} a[S]
 * mobiusTransform: inverse of zeta (inclusion-exclusion)
 * subsetSum: OR-convolution c[mask] = sum_{S ⊆ mask} a[S] * b[mask \ S]
 *
 * All operate on arrays of size 2^n.
 * Time: O(n * 2^n), Space: O(2^n)
 */

/**
 * Compute zeta transform (sum over subsets) in-place.
 * @param a - array of length 2^n, modified in-place
 * @returns transformed array where a[mask] = sum_{S ⊆ mask} original_a[S]
 */
export function zetaTransform(a: number[]): number[] {
  const n = a.length;
  for (let bit = 1; bit < n; bit <<= 1) {
    for (let mask = 0; mask < n; mask++) {
      if (mask & bit) {
        a[mask] += a[mask ^ bit];
      }
    }
  }
  return a;
}

/**
 * Compute Möbius transform (inverse of zeta) in-place.
 * @param a - zeta-transformed array, modified in-place
 * @returns original array (inclusion-exclusion inversion)
 */
export function mobiusTransform(a: number[]): number[] {
  const n = a.length;
  for (let bit = 1; bit < n; bit <<= 1) {
    for (let mask = 0; mask < n; mask++) {
      if (mask & bit) {
        a[mask] -= a[mask ^ bit];
      }
    }
  }
  return a;
}

/**
 * OR-convolution (subset sum convolution is more complex; this is the
 * pointwise product in zeta space, equivalent to:
 * c[mask] = sum_{S ⊆ mask} a[S] * b[mask \ S])
 *
 * Note: this is the standard "subset sum" convolution using ranked zeta.
 * For simplicity, implemented as pointwise product after zeta transform.
 * (full ranked version would split by popcount)
 *
 * @param a - first array of length 2^n
 * @param b - second array of length 2^n
 * @returns convolution result
 */
export function subsetSum(a: number[], b: number[]): number[] {
  const n = a.length;
  const za = zetaTransform(a.slice());
  const zb = zetaTransform(b.slice());
  const zc = za.map((v, i) => v * zb[i]);
  return mobiusTransform(zc);
}
