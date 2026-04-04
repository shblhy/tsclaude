interface CRTResult {
  x: bigint;
  mod: bigint;
  consistent: boolean;
}

function extgcd(a: bigint, b: bigint): [bigint, bigint, bigint] {
  if (b === 0n) return [a, 1n, 0n];
  const [g, x, y] = extgcd(b, a % b);
  return [g, y, x - (a / b) * y];
}

export function chineseRemainderExtended(
  remainders: (number | bigint)[],
  moduli: (number | bigint)[]
): CRTResult {
  let x = 0n;
  let m = 1n;

  for (let i = 0; i < remainders.length; i++) {
    const ri = BigInt(remainders[i]);
    const mi = BigInt(moduli[i]);
    const [g, u] = extgcd(m, mi);
    
    if ((ri - x) % g !== 0n) {
      return { x: 0n, mod: 0n, consistent: false };
    }

    const lcm = m * (mi / g);
    x = ((x + m * (u * ((ri - x) / g) % (mi / g))) % lcm + lcm) % lcm;
    m = lcm;
  }

  return { x, mod: m, consistent: true };
}
