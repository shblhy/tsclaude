// FNV (Fowler-Noll-Vo) hash functions: FNV-1 and FNV-1a for 32-bit and 64-bit

const FNV_PRIME_32 = 16777619;
const FNV_OFFSET_BASIS_32 = 2166136261;

/** FNV-1a 32-bit hash */
export function fnv1a32(data: string | Uint8Array): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  let hash = FNV_OFFSET_BASIS_32;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, FNV_PRIME_32);
    hash = hash >>> 0;
  }
  return hash;
}

/** FNV-1 32-bit hash (multiply first, then XOR) */
export function fnv1_32(data: string | Uint8Array): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  let hash = FNV_OFFSET_BASIS_32;
  for (const byte of bytes) {
    hash = Math.imul(hash, FNV_PRIME_32);
    hash = hash >>> 0;
    hash ^= byte;
  }
  return hash;
}

/** FNV-1a 64-bit hash using BigInt */
export function fnv1a64(data: string | Uint8Array): bigint {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  const FNV_PRIME = 1099511628211n;
  const MASK = (1n << 64n) - 1n;
  let hash = 14695981039346656037n;
  for (const byte of bytes) {
    hash ^= BigInt(byte);
    hash = (hash * FNV_PRIME) & MASK;
  }
  return hash;
}

/** FNV hash as hex string */
export function fnv1a32Hex(data: string | Uint8Array): string {
  return fnv1a32(data).toString(16).padStart(8, '0');
}

/** Check if two strings have equal FNV hashes */
export function fnvEqual(a: string, b: string): boolean {
  return fnv1a32(a) === fnv1a32(b);
}
