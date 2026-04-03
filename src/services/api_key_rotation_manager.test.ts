import { describe, it, expect, beforeEach } from 'vitest';
import { ApiKeyRotationManager } from './api_key_rotation_manager';

describe('ApiKeyRotationManager', () => {
  let mgr: ApiKeyRotationManager;

  beforeEach(() => {
    mgr = new ApiKeyRotationManager([
      { key: 'key-A', label: 'primary' },
      { key: 'key-B', label: 'secondary' },
      { key: 'key-C', label: 'tertiary' },
    ]);
  });

  it('returns first key by default', () => {
    expect(mgr.current()).toBe('key-A');
  });

  it('rotate advances to next key', () => {
    mgr.rotate();
    expect(mgr.current()).toBe('key-B');
  });

  it('rotate wraps around to first key after last', () => {
    mgr.rotate(); // B
    mgr.rotate(); // C
    mgr.rotate(); // wraps to A
    expect(mgr.current()).toBe('key-A');
  });

  it('markFailed disables current key and auto-rotates', () => {
    mgr.markFailed('key-A');
    expect(mgr.current()).toBe('key-B');
  });

  it('markFailed on all keys leaves no usable key', () => {
    mgr.markFailed('key-A');
    mgr.markFailed('key-B');
    mgr.markFailed('key-C');
    expect(mgr.hasUsableKey()).toBe(false);
  });

  it('isHealthy returns true for non-failed key', () => {
    expect(mgr.isHealthy('key-A')).toBe(true);
  });

  it('isHealthy returns false after markFailed', () => {
    mgr.markFailed('key-A');
    expect(mgr.isHealthy('key-A')).toBe(false);
  });

  it('resetFailed re-enables a previously failed key', () => {
    mgr.markFailed('key-A');
    mgr.resetFailed('key-A');
    expect(mgr.isHealthy('key-A')).toBe(true);
  });

  it('usableCount returns count of healthy keys', () => {
    mgr.markFailed('key-A');
    expect(mgr.usableCount()).toBe(2);
  });

  it('list returns all registered key labels', () => {
    const labels = mgr.list().map(e => e.label);
    expect(labels).toContain('primary');
    expect(labels).toContain('secondary');
  });

  it('single key manager still returns that key', () => {
    const single = new ApiKeyRotationManager([{ key: 'only-key', label: 'sole' }]);
    expect(single.current()).toBe('only-key');
  });
});
