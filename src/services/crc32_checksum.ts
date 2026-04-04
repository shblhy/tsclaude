// CRC32 checksum: IEEE 802.3 polynomial 0xEDB88320 (reversed representation)

const CRC_TABLE = (() => {
  const table: number[] = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    }
    table.push(c >>> 0);
  }
  return table;
})();

/** Compute CRC32 checksum */
export function crc32(data: Uint8Array | string, initial = 0xFFFFFFFF): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  let crc = initial >>> 0;
  for (const byte of bytes) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ byte) & 0xFF];
  }
  return ((crc ^ 0xFFFFFFFF) >>> 0);
}

/** CRC32 as hex string */
export function crc32Hex(data: Uint8Array | string): string {
  return crc32(data).toString(16).padStart(8, '0');
}

/** Verify data integrity by comparing CRC */
export function crc32Verify(data: Uint8Array | string, expectedCRC: number): boolean {
  return crc32(data) === (expectedCRC >>> 0);
}

/** Combine two CRC32 values (for streaming) */
export function crc32Combine(crc1: number, data2: Uint8Array | string): number {
  return crc32(data2, ~crc1 >>> 0);
}

/** CRC32C (Castagnoli) with polynomial 0x82F63B78 */
const CRC32C_TABLE = (() => {
  const table: number[] = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? 0x82F63B78 ^ (c >>> 1) : c >>> 1;
    }
    table.push(c >>> 0);
  }
  return table;
})();

export function crc32c(data: Uint8Array | string): number {
  const bytes = typeof data === 'string'
    ? new TextEncoder().encode(data)
    : data;
  let crc = 0xFFFFFFFF;
  for (const byte of bytes) {
    crc = (crc >>> 8) ^ CRC32C_TABLE[(crc ^ byte) & 0xFF];
  }
  return ((crc ^ 0xFFFFFFFF) >>> 0);
}
