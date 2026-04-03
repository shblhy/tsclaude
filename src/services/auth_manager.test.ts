import { describe, it, expect, beforeEach } from 'vitest';
import { AuthManager, AuthToken } from './auth_manager.js';

describe('AuthManager', () => {
  let auth: AuthManager;

  beforeEach(() => {
    auth = new AuthManager();
  });

  it('should store and retrieve an API key', () => {
    auth.setApiKey('sk-ant-test-123');
    expect(auth.getApiKey()).toBe('sk-ant-test-123');
  });

  it('should return null when no API key set', () => {
    expect(auth.getApiKey()).toBeNull();
  });

  it('should validate Anthropic API key format', () => {
    expect(auth.isValidApiKey('sk-ant-api03-abc123')).toBe(true);
    expect(auth.isValidApiKey('invalid-key')).toBe(false);
    expect(auth.isValidApiKey('')).toBe(false);
  });

  it('should detect token expiry', () => {
    const expired: AuthToken = {
      value: 'sk-ant-test',
      expiresAt: Date.now() - 1000,
    };
    expect(auth.isTokenExpired(expired)).toBe(true);
  });

  it('should detect non-expired token', () => {
    const valid: AuthToken = {
      value: 'sk-ant-test',
      expiresAt: Date.now() + 60000,
    };
    expect(auth.isTokenExpired(valid)).toBe(false);
  });

  it('should treat token with no expiry as valid', () => {
    const noExpiry: AuthToken = { value: 'sk-ant-test' };
    expect(auth.isTokenExpired(noExpiry)).toBe(false);
  });

  it('should mask API key for display', () => {
    auth.setApiKey('sk-ant-api03-abcdefghij');
    const masked = auth.getMaskedApiKey();
    expect(masked).toMatch(/^sk-ant-.*\*{4}$/);
    expect(masked).not.toContain('abcdefghij');
  });

  it('should return null masked key when no key set', () => {
    expect(auth.getMaskedApiKey()).toBeNull();
  });

  it('should clear stored key', () => {
    auth.setApiKey('sk-ant-test');
    auth.clearApiKey();
    expect(auth.getApiKey()).toBeNull();
  });

  it('should check authentication status', () => {
    expect(auth.isAuthenticated()).toBe(false);
    auth.setApiKey('sk-ant-api03-test');
    expect(auth.isAuthenticated()).toBe(true);
  });
});
