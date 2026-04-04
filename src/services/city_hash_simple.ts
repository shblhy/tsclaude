// CityHash-inspired simple hash: fast hash for strings, based on similar mix operations
// Simplified CityHash32 and CityHash64

function mix32(a: number, b: number): number {
  a = Math.imul(a, 0x9e3779b9) >>> 0;
  a ^= b >>> 17;
  return a;
}

function rotate32(x: number, k: number): number {
  return ((x << k) | (x >>> (32 - k))) >>> 0;
}

/** CityHash32 simplified */
export function cityHash32(data: string | Uint8Array): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const len = bytes.length;

  if (len <= 4) {
    if (len === 0) return 0;
    let b = bytes[0];
    let c = bytes[len - 1];
    let d = bytes[len >> 1];
    let e = ((b + ((c & 0xFF) << 8)) | (d << 2)) + len;
    return mix32(e, 0x9747b28c);
  }

  const c1 = 0xcc9e2d51;
  const c2 = 0x1b873593;
  let h = len ^ 0xdeadbeef;

  for (let i = 0; i + 4 <= len; i += 4) {
    let k = (bytes[i] | bytes[i+1]<<8 | bytes[i+2]<<16 | bytes[i+3]<<24) >>> 0;
    k = Math.imul(k, c1) >>> 0;
    k = rotate32(k, 15);
    k = Math.imul(k, c2) >>> 0;
    h ^= k;
    h = rotate32(h, 13);
    h = (Math.imul(h, 5) + 0xe6546b64) >>> 0;
  }

  let tail = 0;
  const rem = len & 3;
  const off = len - rem;
  if (rem >= 3) tail ^= bytes[off + 2] << 16;
  if (rem >= 2) tail ^= bytes[off + 1] << 8;
  if (rem >= 1) { tail ^= bytes[off]; tail = Math.imul(tail, c1) >>> 0; }

  h ^= tail;
  h ^= len;
  h = (h ^ (h >>> 16)) >>> 0;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** CityHash64 using BigInt for 64-bit operations */
export function cityHash64(data: string | Uint8Array): bigint {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const len = bytes.length;
  const MASK = (1n << 64n) - 1n;
  const k0 = 0xc3a5c85c97cb3127n;
  const k1 = 0xb492b66fbe98f273n;
  const k2 = 0x9ae16a3b2f90404fn;

  const read64 = (i: number): bigint => {
    let v = 0n;
    for (let j = 0; j < 8 && i + j < len; j++) v |= BigInt(bytes[i + j]) << BigInt(j * 8);
    return v & MASK;
  };

  let h = BigInt(len) * k1;
  for (let i = 0; i + 8 <= len; i += 8) {
    const w = read64(i);
    h = (h ^ (((w * k0) & MASK) ^ ((w >> 47n) * k2) & MASK)) & MASK;
  }
  const rem = len & 7;
  if (rem > 0) h = (h ^ read64(len - rem) * k2) & MASK;
  h = (h ^ (h >> 47n)) & MASK;
  h = (h * k0) & MASK;
  h = (h ^ (h >> 47n)) & MASK;
  return h;
}

/** CityHash32 as hex string */
export function cityHash32Hex(data: string | Uint8Array): string {
  return cityHash32(data).toString(16).padStart(8, '0');
}
