import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crc8, crc16, crc32, verifyCrc32 } from './crc_checksum.js';

describe('crc8', () => {
  it('computes CRC-8 of known bytes', () => {
    const result = crc8([0x31, 0x32, 0x33]); // "123"
    assert.equal(typeof result, 'number');
    assert.ok(result >= 0 && result <= 0xFF);
  });

  it('returns same value for same input', () => {
    const data = [1, 2, 3, 4, 5];
    assert.equal(crc8(data), crc8(data));
  });

  it('differs for different inputs', () => {
    assert.notEqual(crc8([1, 2, 3]), crc8([1, 2, 4]));
  });
});

describe('crc16', () => {
  it('computes CRC-16/CCITT', () => {
    const result = crc16([0x31, 0x32, 0x33, 0x34, 0x35]);
    assert.ok(result >= 0 && result <= 0xFFFF);
  });

  it('returns same value for same input', () => {
    const data = [0x61, 0x62, 0x63]; // "abc"
    assert.equal(crc16(data), crc16(data));
  });
});

describe('crc32', () => {
  it('computes CRC-32 of "123456789"', () => {
    // Known CRC-32 value for "123456789" is 0xCBF43926
    const bytes = [0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39];
    const result = crc32(bytes);
    assert.equal(result >>> 0, 0xCBF43926);
  });

  it('empty input returns 0xFFFFFFFF XOR 0xFFFFFFFF = 0', () => {
    const result = crc32([]);
    assert.equal(result >>> 0, 0x00000000);
  });

  it('differs for different inputs', () => {
    assert.notEqual(crc32([1, 2, 3]), crc32([1, 2, 4]));
  });
});

describe('verifyCrc32', () => {
  it('verifies correct checksum', () => {
    const data = [1, 2, 3, 4, 5];
    const checksum = crc32(data);
    assert.ok(verifyCrc32(data, checksum));
  });

  it('rejects incorrect checksum', () => {
    const data = [1, 2, 3, 4, 5];
    assert.ok(!verifyCrc32(data, 0xDEADBEEF));
  });
});
