// Jenkins hash functions: one-at-a-time, lookup3, and SpookyHash-inspired

/** Jenkins one-at-a-time hash */
export function jenkinsOneAtATime(data: string | Uint8Array): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  let hash = 0;
  for (const byte of bytes) {
    hash = (hash + byte) >>> 0;
    hash = (hash + (hash << 10)) >>> 0;
    hash ^= hash >>> 6;
  }
  hash = (hash + (hash << 3)) >>> 0;
  hash ^= hash >>> 11;
  hash = (hash + (hash << 15)) >>> 0;
  return hash;
}

/** Jenkins lookup3 hashlittle - high quality 32-bit hash */
export function lookup3(data: string | Uint8Array, seed = 0): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const n = bytes.length;
  let a = 0xdeadbeef + n + seed >>> 0;
  let b = a;
  let c = a;

  let i = 0;
  while (i + 12 <= n) {
    a += (bytes[i] | bytes[i+1]<<8 | bytes[i+2]<<16 | bytes[i+3]<<24) >>> 0;
    b += (bytes[i+4] | bytes[i+5]<<8 | bytes[i+6]<<16 | bytes[i+7]<<24) >>> 0;
    c += (bytes[i+8] | bytes[i+9]<<8 | bytes[i+10]<<16 | bytes[i+11]<<24) >>> 0;
    // mix
    a = ((a - c) ^ ((c << 4) | (c >>> 28))) >>> 0; c = (c + b) >>> 0;
    b = ((b - a) ^ ((a << 6) | (a >>> 26))) >>> 0; a = (a + c) >>> 0;
    c = ((c - b) ^ ((b << 8) | (b >>> 24))) >>> 0; b = (b + a) >>> 0;
    a = ((a - c) ^ ((c << 16) | (c >>> 16))) >>> 0; c = (c + b) >>> 0;
    b = ((b - a) ^ ((a << 19) | (a >>> 13))) >>> 0; a = (a + c) >>> 0;
    c = ((c - b) ^ ((b << 4) | (b >>> 28))) >>> 0; b = (b + a) >>> 0;
    i += 12;
  }

  const rem = n - i;
  if (rem >= 1) a += bytes[i];
  if (rem >= 2) a += bytes[i+1] << 8;
  if (rem >= 3) a += bytes[i+2] << 16;
  if (rem >= 4) a += bytes[i+3] << 24;
  if (rem >= 5) b += bytes[i+4];
  if (rem >= 6) b += bytes[i+5] << 8;
  if (rem >= 7) b += bytes[i+6] << 16;
  if (rem >= 8) b += bytes[i+7] << 24;
  if (rem >= 9) c += bytes[i+8];
  if (rem >= 10) c += bytes[i+9] << 8;
  if (rem >= 11) c += bytes[i+10] << 16;

  // final mix
  c = ((c ^ b) - ((b << 14) | (b >>> 18))) >>> 0;
  a = ((a ^ c) - ((c << 11) | (c >>> 21))) >>> 0;
  b = ((b ^ a) - ((a << 25) | (a >>> 7))) >>> 0;
  c = ((c ^ b) - ((b << 16) | (b >>> 16))) >>> 0;
  a = ((a ^ c) - ((c << 4) | (c >>> 28))) >>> 0;
  b = ((b ^ a) - ((a << 14) | (a >>> 18))) >>> 0;
  c = ((c ^ b) - ((b << 24) | (b >>> 8))) >>> 0;
  return c;
}

/** Jenkins hash as hex string */
export function jenkinsHex(data: string | Uint8Array): string {
  return jenkinsOneAtATime(data).toString(16).padStart(8, '0');
}
