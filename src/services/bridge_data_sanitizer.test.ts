import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BridgeDataSanitizer } from './bridge_data_sanitizer.ts';

describe('BridgeDataSanitizer', () => {
  describe('sanitizeString', () => {
    it('masks-api-key', () => {
      const result = BridgeDataSanitizer.sanitizeString('key: sk-ant-abcdef12345');
      assert.ok(!result.includes('sk-ant-abcdef12345'));
      assert.ok(result.includes('[API_KEY]'));
    });

    it('masks-github-token', () => {
      const result = BridgeDataSanitizer.sanitizeString('token ghp_xyz789token');
      assert.ok(!result.includes('ghp_xyz789token'));
      assert.ok(result.includes('[GITHUB_TOKEN]'));
    });

    it('preserves-normal-text', () => {
      const result = BridgeDataSanitizer.sanitizeString('hello world');
      assert.equal(result, 'hello world');
    });

    it('masks-password-field', () => {
      const result = BridgeDataSanitizer.sanitizeString('password=secret123');
      assert.ok(!result.includes('secret123'));
      assert.ok(result.includes('[REDACTED]'));
    });
  });

  describe('sanitize', () => {
    it('sanitizes-nested-object', () => {
      const data = { key: 'sk-ant-abc123', nested: { token: 'ghp_xyz' } };
      const result = BridgeDataSanitizer.sanitize(data) as Record<string, unknown>;
      assert.ok(JSON.stringify(result).includes('[API_KEY]'));
    });

    it('sanitizes-array-elements', () => {
      const data = ['hello', 'sk-ant-key123'];
      const result = BridgeDataSanitizer.sanitize(data) as string[];
      assert.ok(result[1].includes('[API_KEY]'));
    });

    it('passes-through-numbers', () => {
      const result = BridgeDataSanitizer.sanitize(42);
      assert.equal(result, 42);
    });

    it('passes-through-null', () => {
      const result = BridgeDataSanitizer.sanitize(null);
      assert.equal(result, null);
    });
  });

  describe('containsSensitiveData', () => {
    it('detects-api-key', () => {
      assert.equal(BridgeDataSanitizer.containsSensitiveData('sk-ant-key'), true);
    });

    it('detects-github-token', () => {
      assert.equal(BridgeDataSanitizer.containsSensitiveData('ghp_token'), true);
    });

    it('false-for-clean-text', () => {
      assert.equal(BridgeDataSanitizer.containsSensitiveData('hello world'), false);
    });
  });
});
