/** Extended Euclidean Algorithm: returns [gcd, x, y] s.t. a*x + b*y = gcd(a,b). */
export function extendedGcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0];
  const [g, x1, y1] = extendedGcd(b, a % b);
  return [g, y1, x1 - Math.floor(a / b) * y1];
}

/** Chinese Remainder Theorem (general form, handles non-coprime moduli).
 *  Solves system x ≡ r[i] (mod m[i]) for all i.
 *  Returns the smallest non-negative solution, or null if inconsistent. */
export function chineseRemainder(remainders: number[], moduli: number[]): number | null {
  let r = remainders[0];
  let m = moduli[0];

  for (let i = 1; i < moduli.length; i++) {
    const ri = remainders[i];
    const mi = moduli[i];
    // Combine: x ≡ r (mod m) and x ≡ ri (mod mi)
    const [g, p] = extendedGcd(m, mi);
    if ((ri - r) % g !== 0) return null; // No solution

    const lcm = m / g * mi;
    // x = r + m * p * ((ri - r) / g)  mod lcm
    r = ((r + m * (p * ((ri - r) / g) % (mi / g))) % lcm + lcm) % lcm;
    m = lcm;
  }

  return ((r % m) + m) % m;
}
