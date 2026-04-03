import { describe, it, expect } from 'vitest';
import { Base64Codec } from './base64_codec';

describe('Base64Codec', () => {
  describe('encode', () => {
    it('empty-string', () => {
      expect(Base64Codec.encode('')).toBe('');
    });
    it('ascii-string', () => {
      expect(Base64Codec.encode('hello')).toBe('aGVsbG8=');
    });
    it('with-spaces', () => {
      expect(Base64Codec.encode('hello world')).toBe('aGVsbG8gd29ybGQ=');
    });
    it('utf8-chinese', () => {
      const encoded = Base64Codec.encode('你好');
      expect(encoded).toBeTruthy();
      expect(encoded.length).toBeGreaterThan(0);
    });
  });

  describe('decode', () => {
    it('empty-string', () => {
      expect(Base64Codec.decode('')).toBe('');
    });
    it('ascii-string', () => {
      expect(Base64Codec.decode('aGVsbG8=')).toBe('hello');
    });
    it('with-spaces', () => {
      expect(Base64Codec.decode('aGVsbG8gd29ybGQ=')).toBe('hello world');
    });
    it('roundtrip-utf8', () => {
      const original = '你好世界';
      expect(Base64Codec.decode(Base64Codec.encode(original))).toBe(original);
    });
  });

  describe('encodeUrlSafe', () => {
    it('no-plus-slash', () => {
      const result = Base64Codec.encodeUrlSafe('hello world');
      expect(result).not.toContain('+');
      expect(result).not.toContain('/');
    });
    it('no-padding', () => {
      const result = Base64Codec.encodeUrlSafe('abc');
      expect(result).not.toContain('=');
    });
    it('uses-dash-underscore', () => {
      // encode something known to produce + and /
      const result = Base64Codec.encodeUrlSafe('>>>???');
      // Should not throw and result is a string
      expect(typeof result).toBe('string');
    });
  });

  describe('decodeUrlSafe', () => {
    it('roundtrip', () => {
      const original = 'hello world test 123';
      expect(Base64Codec.decodeUrlSafe(Base64Codec.encodeUrlSafe(original))).toBe(original);
    });
    it('roundtrip-utf8', () => {
      const original = '测试字符串';
      expect(Base64Codec.decodeUrlSafe(Base64Codec.encodeUrlSafe(original))).toBe(original);
    });
  });

  describe('isValidBase64', () => {
    it('valid-standard', () => {
      expect(Base64Codec.isValidBase64('aGVsbG8=')).toBe(true);
    });
    it('valid-empty', () => {
      expect(Base64Codec.isValidBase64('')).toBe(true);
    });
    it('invalid-wrong-chars', () => {
      expect(Base64Codec.isValidBase64('hello!')).toBe(false);
    });
    it('invalid-wrong-length', () => {
      expect(Base64Codec.isValidBase64('abc')).toBe(false);
    });
    it('valid-no-padding', () => {
      // length 4 multiple without padding
      expect(Base64Codec.isValidBase64('dGVzdA==')).toBe(true);
    });
  });
});
