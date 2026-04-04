export function fastPow(base: number, exp: number): number {
  if (exp === 0) return 1;
  if (exp % 2 === 0) { const h = fastPow(base, exp / 2); return h * h; }
  return base * fastPow(base, exp - 1);
}

export function modPow(base: number, exp: number, mod: number): number {
  if (exp === 0) return 1;
  if (exp % 2 === 0) { const h = modPow(base, exp / 2, mod); return (h * h) % mod; }
  return (base * modPow(base, exp - 1, mod)) % mod;
}
