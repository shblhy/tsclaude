import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crc32, crc32Hex, crc32Verify, crc32c } from './crc32_checksum.js';

describe('CRC32Checksum', () => {
  it('crc32 of "123456789" is 0xCBF43926', () => {
    assert.equal(crc32('123456789'), 0xCBF43926);
  });

  it('crc32 of empty string is 0x00000000', () => {
    assert.equal(crc32(''), 0x00000000);
  });

  it('crc32Hex produces 8-character lowercase hex', () => {
    const hex = crc32Hex('hello');
    assert.equal(hex.length, 8);
    assert.ok(/^[0-9a-f]{8}$/.test(hex));
  });

  it('same string always produces same CRC', () => {
    assert.equal(crc32('hello world'), crc32('hello world'));
  });

  it('different strings produce different CRCs', () => {
    assert.notEqual(crc32('hello'), crc32('world'));
  });

  it('crc32Verify returns true for matching CRC', () => {
    const data = 'test data';
    const checksum = crc32(data);
    assert.ok(crc32Verify(data, checksum));
  });

  it('crc32Verify returns false for wrong CRC', () => {
    assert.ok(!crc32Verify('test', 12345));
  });

  it('crc32c of "123456789" is 0xE3069283', () => {
    assert.equal(crc32c('123456789'), 0xE3069283);
  });

  it('crc32 on binary data', () => {
    const data = new Uint8Array([0, 1, 2, 3, 4]);
    const checksum = crc32(data);
    assert.ok(typeof checksum === 'number');
    assert.equal(crc32Verify(data, checksum), true);
  });
});
