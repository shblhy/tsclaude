import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BridgeAuthTokenManager } from './bridge_auth_token_manager.js';

describe('BridgeAuthTokenManager', () => {
  describe('setToken', () => {
    it('stores token', () => {
      const m = new BridgeAuthTokenManager();
      m.setToken('my-jwt-token');
      assert.ok(m.hasToken());
    });
  });

  describe('hasToken', () => {
    it('returns false initially', () => {
      const m = new BridgeAuthTokenManager();
      assert.ok(!m.hasToken());
    });

    it('returns true after setting', () => {
      const m = new BridgeAuthTokenManager();
      m.setToken('token');
      assert.ok(m.hasToken());
    });
  });

  describe('getToken', () => {
    it('returns null before set', () => {
      const m = new BridgeAuthTokenManager();
      assert.equal(m.getToken(), null);
    });

    it('returns set token', () => {
      const m = new BridgeAuthTokenManager();
      m.setToken('abc123');
      assert.equal(m.getToken(), 'abc123');
    });
  });

  describe('buildAuthHeader', () => {
    it('builds Bearer header with token', () => {
      const m = new BridgeAuthTokenManager();
      m.setToken('my-token');
      const h = m.buildAuthHeader();
      assert.equal(h.Authorization, 'Bearer my-token');
    });

    it('returns empty header when no token', () => {
      const m = new BridgeAuthTokenManager();
      const h = m.buildAuthHeader();
      assert.equal(h.Authorization, '');
    });
  });

  describe('clear', () => {
    it('removes stored token', () => {
      const m = new BridgeAuthTokenManager();
      m.setToken('token');
      m.clear();
      assert.ok(!m.hasToken());
    });
  });

  describe('isExpired', () => {
    it('returns true for expired token', () => {
      const m = new BridgeAuthTokenManager();
      // Create a token that expired in the past
      const expiredTs = Math.floor(Date.now() / 1000) - 3600;
      const fakeJwt = `header.${Buffer.from(JSON.stringify({ exp: expiredTs })).toString('base64')}.sig`;
      assert.ok(m.isExpired(fakeJwt));
    });

    it('returns false for non-jwt token', () => {
      const m = new BridgeAuthTokenManager();
      assert.ok(!m.isExpired('not-a-jwt'));
    });
  });
});
