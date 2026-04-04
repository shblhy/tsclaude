// MurmurHash3 - fast non-cryptographic hash (32-bit and 128-bit variants)

function fmix32(h: number): number {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** MurmurHash3 32-bit */
export function murmurhash3_32(data: string | Uint8Array, seed = 0): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const len = bytes.length;
  let h1 = seed >>> 0;
  const c1 = 0xcc9e2d51;
  const c2 = 0x1b873593;
  const nblocks = Math.floor(len / 4);

  for (let i = 0; i < nblocks; i++) {
    let k1 = (bytes[i * 4] | bytes[i * 4 + 1] << 8 | bytes[i * 4 + 2] << 16 | bytes[i * 4 + 3] << 24) >>> 0;
    k1 = Math.imul(k1, c1) >>> 0;
    k1 = ((k1 << 15) | (k1 >>> 17)) >>> 0;
    k1 = Math.imul(k1, c2) >>> 0;
    h1 ^= k1;
    h1 = ((h1 << 13) | (h1 >>> 19)) >>> 0;
    h1 = (Math.imul(h1, 5) + 0xe6546b64) >>> 0;
  }

  let k1 = 0;
  const tail = nblocks * 4;
  switch (len & 3) {
    case 3: k1 ^= bytes[tail + 2] << 16; // fall through
    case 2: k1 ^= bytes[tail + 1] << 8;  // fall through
    case 1:
      k1 ^= bytes[tail];
      k1 = Math.imul(k1, c1) >>> 0;
      k1 = ((k1 << 15) | (k1 >>> 17)) >>> 0;
      k1 = Math.imul(k1, c2) >>> 0;
      h1 ^= k1;
  }

  h1 ^= len;
  return fmix32(h1);
}

/** MurmurHash3 as hex string */
export function murmurhash3_32Hex(data: string | Uint8Array, seed = 0): string {
  return murmurhash3_32(data, seed).toString(16).padStart(8, '0');
}

/** Verify two values have same murmur hash */
export function murmurEqual(a: string, b: string, seed = 0): boolean {
  return murmurhash3_32(a, seed) === murmurhash3_32(b, seed);
}

/** MurmurHash3 128-bit (x64 variant) - returns two BigInts [h1, h2] */
export function murmurhash3_128(data: string | Uint8Array, seed = 0): [bigint, bigint] {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const len = bytes.length;
  const c1 = 0x87c37b91114253d5n;
  const c2 = 0x4cf5ad432745937fn;
  const MASK = (1n << 64n) - 1n;
  let h1 = BigInt(seed) & MASK;
  let h2 = BigInt(seed) & MASK;

  const rotl64 = (v: bigint, r: number) => ((v << BigInt(r)) | (v >> BigInt(64 - r))) & MASK;
  const nblocks = Math.floor(len / 16);

  for (let i = 0; i < nblocks; i++) {
    let k1 = 0n, k2 = 0n;
    for (let j = 7; j >= 0; j--) {
      k1 = (k1 << 8n) | BigInt(bytes[i * 16 + j]);
      k2 = (k2 << 8n) | BigInt(bytes[i * 16 + j + 8]);
    }
    k1 = (k1 * c1) & MASK; k1 = rotl64(k1, 31); k1 = (k1 * c2) & MASK; h1 ^= k1;
    h1 = rotl64(h1, 27); h1 = ((h1 + h2) * 5n + 0x52dce729n) & MASK;
    k2 = (k2 * c2) & MASK; k2 = rotl64(k2, 33); k2 = (k2 * c1) & MASK; h2 ^= k2;
    h2 = rotl64(h2, 31); h2 = ((h2 + h1) * 5n + 0x38495ab5n) & MASK;
  }

  h1 ^= BigInt(len); h2 ^= BigInt(len);
  h1 += h2; h2 += h1; h1 &= MASK; h2 &= MASK;
  // fmix64 simplified
  const fmix64 = (k: bigint): bigint => {
    k = (k ^ (k >> 33n)) & MASK; k = (k * 0xff51afd7ed558ccdn) & MASK;
    k = (k ^ (k >> 33n)) & MASK; k = (k * 0xc4ceb9fe1a85ec53n) & MASK;
    return (k ^ (k >> 33n)) & MASK;
  };
  h1 = fmix64(h1); h2 = fmix64(h2);
  return [h1 + h2 & MASK, h2 + h1 & MASK];
}
