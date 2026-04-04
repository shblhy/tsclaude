function modInverse(a: bigint, m: bigint): bigint {
  let [g, x] = [a, 1n];
  let [b, y] = [m, 0n];
  while (b !== 0n) {
    const q = g / b;
    [g, b] = [b, g - q * b];
    [x, y] = [y, x - q * y];
  }
  return ((x % m) + m) % m;
}

export function garner(remainders: bigint[], moduli: bigint[]): bigint {
  const n = remainders.length;
  const coeffs = [...remainders];
  
  // Forward phase: compute mixed-radix representation
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      coeffs[i] = ((coeffs[i] - coeffs[j]) * modInverse(moduli[j], moduli[i]) % moduli[i] + moduli[i]) % moduli[i];
    }
  }
  
  // Backward phase: reconstruct x
  let result = 0n;
  let product = 1n;
  for (let i = 0; i < n; i++) {
    result += coeffs[i] * product;
    product *= moduli[i];
  }
  
  return result % product;
}
