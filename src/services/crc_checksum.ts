/**
 * CRC (Cyclic Redundancy Check) Checksums
 * CRC-8: 8-bit checksum using polynomial 0x07 (CCITT)
 * CRC-16: 16-bit checksum using polynomial 0x1021 (CCITT/X-25)
 * CRC-32: 32-bit checksum using IEEE 802.3 polynomial 0xEDB88320 (reflected)
 */

function buildCrc8Table(): Uint8Array {
  const table = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    let crc = i;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x80 ? (crc << 1) ^ 0x07 : crc << 1;
    }
    table[i] = crc & 0xFF;
  }
  return table;
}

function buildCrc16Table(): Uint16Array {
  const table = new Uint16Array(256);
  for (let i = 0; i < 256; i++) {
    let crc = i << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
    }
    table[i] = crc & 0xFFFF;
  }
  return table;
}

function buildCrc32Table(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let crc = i;
    for (let j = 0; j < 8; j++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xEDB88320 : crc >>> 1;
    }
    table[i] = crc >>> 0;
  }
  return table;
}

const CRC8_TABLE = buildCrc8Table();
const CRC16_TABLE = buildCrc16Table();
const CRC32_TABLE = buildCrc32Table();

export function crc8(data: number[]): number {
  let crc = 0x00;
  for (const byte of data) {
    crc = CRC8_TABLE[(crc ^ byte) & 0xFF];
  }
  return crc;
}

export function crc16(data: number[]): number {
  let crc = 0xFFFF;
  for (const byte of data) {
    crc = ((crc << 8) ^ CRC16_TABLE[((crc >>> 8) ^ byte) & 0xFF]) & 0xFFFF;
  }
  return crc;
}

export function crc32(data: number[]): number {
  let crc = 0xFFFFFFFF;
  for (const byte of data) {
    crc = (CRC32_TABLE[(crc ^ byte) & 0xFF] ^ (crc >>> 8)) >>> 0;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

export function verifyCrc32(data: number[], expectedCrc: number): boolean {
  return crc32(data) === (expectedCrc >>> 0);
}
