/**
 * TDD 测试：ShellEnvironmentNormalizer
 *
 * 对应 Claude Code 的 shell_environment_builder.ts
 * 标准化 Bash 工具的 shell 环境变量，过滤危险变量，注入必要变量
 */
import { describe, it, expect } from 'vitest';
import { ShellEnvironmentNormalizer } from './shell_environment_normalizer.js';

describe('ShellEnvironmentNormalizer', () => {
  // ── normalize ──────────────────────────────────────────────────────────────

  it('returns a plain object', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({});
    expect(typeof env).toBe('object');
    expect(env).not.toBeNull();
  });

  it('passes through safe environment variables', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ PATH: '/usr/bin', HOME: '/home/user' });
    expect(env['PATH']).toBe('/usr/bin');
    expect(env['HOME']).toBe('/home/user');
  });

  // ── blocked variables ─────────────────────────────────────────────────────

  it('strips BASH_ENV (code injection risk)', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ BASH_ENV: '/evil.sh', PATH: '/bin' });
    expect(env['BASH_ENV']).toBeUndefined();
  });

  it('strips ENV variable', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ ENV: '/evil', PATH: '/bin' });
    expect(env['ENV']).toBeUndefined();
  });

  it('strips LD_PRELOAD (shared library injection)', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ LD_PRELOAD: '/evil.so' });
    expect(env['LD_PRELOAD']).toBeUndefined();
  });

  it('strips LD_LIBRARY_PATH', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ LD_LIBRARY_PATH: '/evil/lib' });
    expect(env['LD_LIBRARY_PATH']).toBeUndefined();
  });

  it('strips DYLD_INSERT_LIBRARIES (macOS injection)', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ DYLD_INSERT_LIBRARIES: '/evil.dylib' });
    expect(env['DYLD_INSERT_LIBRARIES']).toBeUndefined();
  });

  // ── injected variables ────────────────────────────────────────────────────

  it('sets TERM=xterm-256color if not present', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({});
    expect(env['TERM']).toBe('xterm-256color');
  });

  it('preserves existing TERM if set', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({ TERM: 'dumb' });
    expect(env['TERM']).toBe('dumb');
  });

  it('sets NONINTERACTIVE=1', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.normalize({});
    expect(env['NONINTERACTIVE']).toBe('1');
  });

  // ── withOverrides ─────────────────────────────────────────────────────────

  it('withOverrides merges override values after normalization', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.withOverrides({ PATH: '/usr/bin' }, { CUSTOM: 'yes' });
    expect(env['CUSTOM']).toBe('yes');
    expect(env['NONINTERACTIVE']).toBe('1');
  });

  it('withOverrides override cannot inject blocked variable', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    const env = normalizer.withOverrides({}, { LD_PRELOAD: '/evil.so' });
    // blocked list applies even to overrides
    expect(env['LD_PRELOAD']).toBeUndefined();
  });

  // ── blockedKeys list ──────────────────────────────────────────────────────

  it('blockedKeys returns non-empty array', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    expect(normalizer.blockedKeys.length).toBeGreaterThan(0);
  });

  it('BASH_ENV is in blockedKeys', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    expect(normalizer.blockedKeys).toContain('BASH_ENV');
  });

  // ── isBlocked ─────────────────────────────────────────────────────────────

  it('isBlocked returns true for known dangerous key', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    expect(normalizer.isBlocked('LD_PRELOAD')).toBe(true);
  });

  it('isBlocked returns false for safe key', () => {
    const normalizer = new ShellEnvironmentNormalizer();
    expect(normalizer.isBlocked('PATH')).toBe(false);
  });
});
