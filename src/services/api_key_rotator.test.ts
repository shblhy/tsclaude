/**
 * ApiKeyRotator 单元测试
 * TDD: 先写测试
 *
 * API 密钥轮换管理器：管理多个 API Key，按策略轮换使用
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiKeyRotator, RotationStrategy } from './api_key_rotator.js';

describe('ApiKeyRotator', () => {
  describe('addKey / getNext (round-robin)', () => {
    it('returns undefined when no keys added', () => {
      const rotator = new ApiKeyRotator();
      assert.equal(rotator.getNext(), undefined);
    });

    it('returns single key repeatedly', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-A');
      assert.equal(rotator.getNext(), 'key-A');
      assert.equal(rotator.getNext(), 'key-A');
    });

    it('rotates through keys in order by default', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-1');
      rotator.addKey('key-2');
      rotator.addKey('key-3');
      assert.equal(rotator.getNext(), 'key-1');
      assert.equal(rotator.getNext(), 'key-2');
      assert.equal(rotator.getNext(), 'key-3');
      assert.equal(rotator.getNext(), 'key-1');
    });
  });

  describe('removeKey', () => {
    it('removes a key from rotation', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-A');
      rotator.addKey('key-B');
      rotator.removeKey('key-A');
      assert.equal(rotator.getNext(), 'key-B');
      assert.equal(rotator.getNext(), 'key-B');
    });

    it('handles removing non-existent key gracefully', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-A');
      assert.doesNotThrow(() => rotator.removeKey('no-such-key'));
    });
  });

  describe('markExhausted / isExhausted', () => {
    it('marks key as exhausted and skips it', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-1');
      rotator.addKey('key-2');
      rotator.markExhausted('key-1');
      assert.equal(rotator.getNext(), 'key-2');
      assert.equal(rotator.getNext(), 'key-2');
    });

    it('isExhausted returns false before mark', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-X');
      assert.equal(rotator.isExhausted('key-X'), false);
    });

    it('isExhausted returns true after mark', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-X');
      rotator.markExhausted('key-X');
      assert.equal(rotator.isExhausted('key-X'), true);
    });

    it('returns undefined when all keys exhausted', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-A');
      rotator.markExhausted('key-A');
      assert.equal(rotator.getNext(), undefined);
    });
  });

  describe('resetExhausted', () => {
    it('resets exhausted state for a key', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-A');
      rotator.markExhausted('key-A');
      rotator.resetExhausted('key-A');
      assert.equal(rotator.isExhausted('key-A'), false);
      assert.equal(rotator.getNext(), 'key-A');
    });
  });

  describe('getActiveCount / getTotalCount', () => {
    it('reports zero counts when empty', () => {
      const rotator = new ApiKeyRotator();
      assert.equal(rotator.getTotalCount(), 0);
      assert.equal(rotator.getActiveCount(), 0);
    });

    it('counts total and active correctly', () => {
      const rotator = new ApiKeyRotator();
      rotator.addKey('key-1');
      rotator.addKey('key-2');
      rotator.addKey('key-3');
      rotator.markExhausted('key-2');
      assert.equal(rotator.getTotalCount(), 3);
      assert.equal(rotator.getActiveCount(), 2);
    });
  });

  describe('RotationStrategy.Random', () => {
    it('returns a valid key from the pool', () => {
      const rotator = new ApiKeyRotator(RotationStrategy.Random);
      rotator.addKey('key-X');
      rotator.addKey('key-Y');
      const key = rotator.getNext();
      assert.ok(key === 'key-X' || key === 'key-Y');
    });
  });
});
