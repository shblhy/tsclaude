/**
 * TDD: OAuthTokenManager - OAuth 令牌存储与生命周期管理
 *
 * 测试覆盖：
 * 1. 存储 access token 和 refresh token
 * 2. 检测 token 过期
 * 3. 自动刷新（通过注入的 refresh 函数）
 * 4. 刷新失败时清除令牌
 * 5. 清除令牌接口
 * 6. 令牌剩余时间计算
 * 7. 并发刷新请求合并（dedup）
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OAuthTokenManager,
  TokenSet,
  OAuthTokenManagerOptions,
} from './oauth_token_manager.js';

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────

describe('OAuthTokenManager', () => {
  it('stores and retrieves token set', () => {
    const mgr = new OAuthTokenManager();
    const tokens: TokenSet = {
      accessToken: 'at_123',
      refreshToken: 'rt_456',
      expiresAt: Date.now() + 3600_000,
    };
    mgr.setTokens(tokens);
    const stored = mgr.getTokens();
    assert.equal(stored?.accessToken, 'at_123');
    assert.equal(stored?.refreshToken, 'rt_456');
  });

  it('returns null when no tokens stored', () => {
    const mgr = new OAuthTokenManager();
    assert.equal(mgr.getTokens(), null);
  });

  it('isExpired returns false for valid token', () => {
    const mgr = new OAuthTokenManager();
    mgr.setTokens({
      accessToken: 'at',
      refreshToken: 'rt',
      expiresAt: Date.now() + 3600_000,
    });
    assert.equal(mgr.isExpired(), false);
  });

  it('isExpired returns true when past expiresAt', () => {
    const mgr = new OAuthTokenManager();
    mgr.setTokens({
      accessToken: 'at',
      refreshToken: 'rt',
      expiresAt: Date.now() - 1000,
    });
    assert.equal(mgr.isExpired(), true);
  });

  it('isExpired returns true within buffer window', () => {
    const mgr = new OAuthTokenManager({ expiryBufferMs: 60_000 });
    mgr.setTokens({
      accessToken: 'at',
      refreshToken: 'rt',
      expiresAt: Date.now() + 30_000, // expires in 30s, buffer is 60s
    });
    assert.equal(mgr.isExpired(), true);
  });

  it('refreshes tokens via injected refresh function', async () => {
    const newTokens: TokenSet = {
      accessToken: 'new_at',
      refreshToken: 'new_rt',
      expiresAt: Date.now() + 3600_000,
    };
    const refreshFn = async (_rt: string) => newTokens;

    const mgr = new OAuthTokenManager({ refreshFn });
    mgr.setTokens({
      accessToken: 'old_at',
      refreshToken: 'old_rt',
      expiresAt: Date.now() - 1000,
    });

    const result = await mgr.ensureFresh();
    assert.equal(result?.accessToken, 'new_at');
    assert.equal(mgr.getTokens()?.accessToken, 'new_at');
  });

  it('clears tokens on refresh failure', async () => {
    const refreshFn = async (_rt: string): Promise<TokenSet> => {
      throw new Error('refresh failed');
    };
    const mgr = new OAuthTokenManager({ refreshFn });
    mgr.setTokens({
      accessToken: 'old_at',
      refreshToken: 'old_rt',
      expiresAt: Date.now() - 1000,
    });

    const result = await mgr.ensureFresh();
    assert.equal(result, null);
    assert.equal(mgr.getTokens(), null);
  });

  it('clears tokens explicitly', () => {
    const mgr = new OAuthTokenManager();
    mgr.setTokens({ accessToken: 'at', refreshToken: 'rt', expiresAt: Date.now() + 3600_000 });
    mgr.clearTokens();
    assert.equal(mgr.getTokens(), null);
  });

  it('calculates remaining seconds', () => {
    const mgr = new OAuthTokenManager();
    mgr.setTokens({
      accessToken: 'at',
      refreshToken: 'rt',
      expiresAt: Date.now() + 60_000,
    });
    const remaining = mgr.remainingSeconds();
    assert.ok(remaining !== null && remaining > 50 && remaining <= 60);
  });

  it('returns null remainingSeconds when no tokens', () => {
    const mgr = new OAuthTokenManager();
    assert.equal(mgr.remainingSeconds(), null);
  });

  it('deduplicates concurrent refresh calls', async () => {
    let callCount = 0;
    const refreshFn = async (_rt: string): Promise<TokenSet> => {
      callCount++;
      return { accessToken: 'fresh', refreshToken: 'rt', expiresAt: Date.now() + 3600_000 };
    };

    const mgr = new OAuthTokenManager({ refreshFn });
    mgr.setTokens({ accessToken: 'old', refreshToken: 'rt', expiresAt: Date.now() - 1 });

    // Concurrent refreshes
    await Promise.all([mgr.ensureFresh(), mgr.ensureFresh(), mgr.ensureFresh()]);
    assert.equal(callCount, 1);
  });

  it('returns valid tokens directly without refresh when not expired', async () => {
    let refreshCalled = false;
    const refreshFn = async (_rt: string): Promise<TokenSet> => {
      refreshCalled = true;
      return { accessToken: 'new', refreshToken: 'rt', expiresAt: Date.now() + 3600_000 };
    };
    const mgr = new OAuthTokenManager({ refreshFn });
    mgr.setTokens({ accessToken: 'valid', refreshToken: 'rt', expiresAt: Date.now() + 3600_000 });

    const result = await mgr.ensureFresh();
    assert.equal(result?.accessToken, 'valid');
    assert.equal(refreshCalled, false);
  });
});
