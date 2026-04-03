import { describe, it } from 'node:test';
import assert from 'node:assert';
import { isValidEmail, isValidUrl, isValidIPv4, isValidIPv6 } from './format_validator';

describe('format_validator', () => {
  describe('isValidEmail', () => {
    it('should validate correct emails', () => {
      assert.strictEqual(isValidEmail('test@example.com'), true);
      assert.strictEqual(isValidEmail('user.name@domain.co.uk'), true);
      assert.strictEqual(isValidEmail('user+tag@example.com'), true);
    });

    it('should reject invalid emails', () => {
      assert.strictEqual(isValidEmail('invalid'), false);
      assert.strictEqual(isValidEmail('@example.com'), false);
      assert.strictEqual(isValidEmail('user@'), false);
      assert.strictEqual(isValidEmail(''), false);
    });
  });

  describe('isValidUrl', () => {
    it('should validate correct URLs', () => {
      assert.strictEqual(isValidUrl('https://example.com'), true);
      assert.strictEqual(isValidUrl('http://localhost:3000'), true);
      assert.strictEqual(isValidUrl('ftp://files.example.com'), true);
    });

    it('should reject invalid URLs', () => {
      assert.strictEqual(isValidUrl('not a url'), false);
      assert.strictEqual(isValidUrl(''), false);
    });
  });

  describe('isValidIPv4', () => {
    it('should validate correct IPv4', () => {
      assert.strictEqual(isValidIPv4('192.168.1.1'), true);
      assert.strictEqual(isValidIPv4('0.0.0.0'), true);
      assert.strictEqual(isValidIPv4('255.255.255.255'), true);
    });

    it('should reject invalid IPv4', () => {
      assert.strictEqual(isValidIPv4('256.1.1.1'), false);
      assert.strictEqual(isValidIPv4('1.1.1'), false);
      assert.strictEqual(isValidIPv4(''), false);
    });
  });

  describe('isValidIPv6', () => {
    it('should validate correct IPv6', () => {
      assert.strictEqual(isValidIPv6('2001:0db8:85a3:0000:0000:8a2e:0370:7334'), true);
      assert.strictEqual(isValidIPv6('::1'), true);
      assert.strictEqual(isValidIPv6('fe80::'), true);
    });

    it('should reject invalid IPv6', () => {
      assert.strictEqual(isValidIPv6('gggg::1'), false);
      assert.strictEqual(isValidIPv6(''), false);
    });
  });
});
