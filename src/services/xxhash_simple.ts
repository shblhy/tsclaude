// xxHash - extremely fast non-cryptographic hash algorithm
// xxHash32 and xxHash64 implementations

const PRIME32_1 = 2654435761;
const PRIME32_2 = 2246822519;
const PRIME32_3 = 3266489917;
const PRIME32_4 = 668265263;
const PRIME32_5 = 374761393;

function u32(x: number): number { return x >>> 0; }
function rotl32(x: number, r: number): number { return u32((x << r) | (x >>> (32 - r))); }
function round32(acc: number, input: number): number {
  acc = u32(acc + u32(Math.imul(input, PRIME32_2)));
  acc = rotl32(acc, 13);
  return u32(Math.imul(acc, PRIME32_1));
}

/** xxHash32 */
export function xxhash32(data: string | Uint8Array, seed = 0): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const len = bytes.length;
  let pos = 0;
  let h32: number;

  if (len >= 16) {
    let v1 = u32(seed + PRIME32_1 + PRIME32_2);
    let v2 = u32(seed + PRIME32_2);
    let v3 = u32(seed);
    let v4 = u32(seed - PRIME32_1);

    while (pos <= len - 16) {
      v1 = round32(v1, (bytes[pos] | bytes[pos+1]<<8 | bytes[pos+2]<<16 | bytes[pos+3]<<24) >>> 0); pos += 4;
      v2 = round32(v2, (bytes[pos] | bytes[pos+1]<<8 | bytes[pos+2]<<16 | bytes[pos+3]<<24) >>> 0); pos += 4;
      v3 = round32(v3, (bytes[pos] | bytes[pos+1]<<8 | bytes[pos+2]<<16 | bytes[pos+3]<<24) >>> 0); pos += 4;
      v4 = round32(v4, (bytes[pos] | bytes[pos+1]<<8 | bytes[pos+2]<<16 | bytes[pos+3]<<24) >>> 0); pos += 4;
    }

    h32 = u32(rotl32(v1, 1) + rotl32(v2, 7) + rotl32(v3, 12) + rotl32(v4, 18));
  } else {
    h32 = u32(seed + PRIME32_5);
  }

  h32 = u32(h32 + len);

  while (pos <= len - 4) {
    const chunk = (bytes[pos] | bytes[pos+1]<<8 | bytes[pos+2]<<16 | bytes[pos+3]<<24) >>> 0;
    h32 = u32(rotl32(u32(h32 + u32(Math.imul(chunk, PRIME32_3))), 17));
    h32 = u32(Math.imul(h32, PRIME32_4));
    pos += 4;
  }

  while (pos < len) {
    h32 = u32(rotl32(u32(h32 + u32(Math.imul(bytes[pos], PRIME32_5))), 11));
    h32 = u32(Math.imul(h32, PRIME32_1));
    pos++;
  }

  h32 ^= h32 >>> 15;
  h32 = u32(Math.imul(h32, PRIME32_2));
  h32 ^= h32 >>> 13;
  h32 = u32(Math.imul(h32, PRIME32_3));
  return (h32 ^ (h32 >>> 16)) >>> 0;
}

/** xxHash32 as hex */
export function xxhash32Hex(data: string | Uint8Array, seed = 0): string {
  return xxhash32(data, seed).toString(16).padStart(8, '0');
}

/** xxHash64 using BigInt */
export function xxhash64(data: string | Uint8Array, seed = 0n): bigint {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const MASK = (1n << 64n) - 1n;
  const P1 = 11400714785074694791n;
  const P2 = 14029467366897019727n;
  const P3 = 1609587929392839161n;
  const P4 = 9650029242287828579n;
  const P5 = 2870177450012600261n;
  const rotl64 = (v: bigint, r: number) => ((v << BigInt(r)) | (v >> BigInt(64 - r))) & MASK;
  const round = (acc: bigint, inp: bigint) => (rotl64((acc + ((inp * P2) & MASK)) & MASK, 31) * P1) & MASK;

  const len = bytes.length;
  let pos = 0;
  let h64: bigint;

  if (len >= 32) {
    let [v1, v2, v3, v4] = [
      (seed + P1 + P2) & MASK, (seed + P2) & MASK, seed & MASK, (seed - P1 + BigInt(2)**64n) & MASK
    ];
    const read8 = (i: number) => {
      let v = 0n;
      for (let j = 0; j < 8; j++) v |= BigInt(bytes[i + j]) << BigInt(j * 8);
      return v & MASK;
    };
    while (pos <= len - 32) {
      v1 = round(v1, read8(pos)); v2 = round(v2, read8(pos+8));
      v3 = round(v3, read8(pos+16)); v4 = round(v4, read8(pos+24));
      pos += 32;
    }
    h64 = (rotl64(v1, 1) + rotl64(v2, 7) + rotl64(v3, 12) + rotl64(v4, 18)) & MASK;
  } else {
    h64 = (seed + P5) & MASK;
  }

  h64 = (h64 + BigInt(len)) & MASK;
  // simplified tail processing
  while (pos < len) {
    h64 = (rotl64((h64 ^ ((BigInt(bytes[pos]) * P5) & MASK)) & MASK, 11) * P1) & MASK;
    pos++;
  }

  h64 = ((h64 ^ (h64 >> 33n)) * P2) & MASK;
  h64 = ((h64 ^ (h64 >> 29n)) * P3) & MASK;
  return (h64 ^ (h64 >> 32n)) & MASK;
}
