import { describe, it } from 'node:test';
import assert from 'node:assert';
import { base64Encode, base64Decode, base64UrlEncode, base64UrlDecode } from './base64_utils';

describe('base64_utils', () => {
  describe('base64Encode', () => {
    it('should encode string to base64', () => {
      assert.strictEqual(base64Encode('hello'), 'aGVsbG8=');
      assert.strictEqual(base64Encode('world'), 'd29ybGQ=');
    });

    it('should handle empty string', () => {
      assert.strictEqual(base64Encode(''), '');
    });
  });

  describe('base64Decode', () => {
    it('should decode base64 to string', () => {
      assert.strictEqual(base64Decode('aGVsbG8='), 'hello');
      assert.strictEqual(base64Decode('d29ybGQ='), 'world');
    });

    it('should handle empty string', () => {
      assert.strictEqual(base64Decode(''), '');
    });
  });

  describe('base64UrlEncode', () => {
    it('should encode for URL-safe base64', () => {
      const result = base64UrlEncode('hello world!');
      assert.ok(!result.includes('+'));
      assert.ok(!result.includes('/'));
      assert.ok(!result.includes('='));
    });
  });

  describe('base64UrlDecode', () => {
    it('should decode URL-safe base64', () => {
      const encoded = base64UrlEncode('hello world!');
      const decoded = base64UrlDecode(encoded);
      assert.strictEqual(decoded, 'hello world!');
    });
  });
});
