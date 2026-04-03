/**
 * TDD 测试：FilePathBoundaryEnforcer
 *
 * 对应 Claude Code 的 file_path_boundary_checker.ts
 * 强制工具操作不能越过允许的根目录边界（防止路径遍历攻击）
 */
import { describe, it, expect } from 'vitest';
import {
  FilePathBoundaryEnforcer,
  BoundaryViolationReason,
} from './file_path_boundary_enforcer.js';

describe('FilePathBoundaryEnforcer', () => {
  const enforcer = new FilePathBoundaryEnforcer('/home/user/project');

  // ── isAllowed ─────────────────────────────────────────────────────────────

  it('allows path within root', () => {
    expect(enforcer.isAllowed('/home/user/project/src/main.ts')).toBe(true);
  });

  it('allows root itself', () => {
    expect(enforcer.isAllowed('/home/user/project')).toBe(true);
  });

  it('denies path outside root', () => {
    expect(enforcer.isAllowed('/home/user/other-project/file.ts')).toBe(false);
  });

  it('denies path above root via traversal', () => {
    expect(enforcer.isAllowed('/home/user/project/../../../etc/passwd')).toBe(false);
  });

  it('denies absolute path outside root (no traversal needed)', () => {
    expect(enforcer.isAllowed('/etc/hosts')).toBe(false);
  });

  // ── check (detailed result) ───────────────────────────────────────────────

  it('check returns allowed=true for valid path', () => {
    const result = enforcer.check('/home/user/project/README.md');
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('check returns OUTSIDE_ROOT reason for out-of-bounds path', () => {
    const result = enforcer.check('/tmp/evil.sh');
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe(BoundaryViolationReason.OUTSIDE_ROOT);
  });

  it('check resolves traversal and detects violation', () => {
    const result = enforcer.check('/home/user/project/../../secret');
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe(BoundaryViolationReason.OUTSIDE_ROOT);
  });

  // ── multiple roots ─────────────────────────────────────────────────────────

  it('addRoot extends allowed paths', () => {
    const e = new FilePathBoundaryEnforcer('/project');
    e.addRoot('/shared');
    expect(e.isAllowed('/shared/lib/utils.ts')).toBe(true);
    expect(e.isAllowed('/project/src/main.ts')).toBe(true);
    expect(e.isAllowed('/etc/passwd')).toBe(false);
  });

  it('roots returns list of all allowed roots', () => {
    const e = new FilePathBoundaryEnforcer('/project');
    e.addRoot('/shared');
    const roots = e.roots;
    expect(roots).toContain('/project');
    expect(roots).toContain('/shared');
    expect(roots).toHaveLength(2);
  });

  // ── normalize ──────────────────────────────────────────────────────────────

  it('resolve returns absolute normalized path', () => {
    const resolved = enforcer.resolve('/home/user/project/./src/../README.md');
    expect(resolved).toBe('/home/user/project/README.md');
  });

  // ── relative paths ─────────────────────────────────────────────────────────

  it('relative path resolved against root is allowed', () => {
    // resolveRelative resolves against the first root
    const resolved = enforcer.resolveRelative('src/main.ts');
    expect(enforcer.isAllowed(resolved)).toBe(true);
  });

  it('relative traversal escaping root is denied', () => {
    const resolved = enforcer.resolveRelative('../../etc/passwd');
    expect(enforcer.isAllowed(resolved)).toBe(false);
  });

  // ── withinAnyRoot helper ──────────────────────────────────────────────────

  it('withinAnyRoot matches partial prefix correctly', () => {
    const e = new FilePathBoundaryEnforcer('/project');
    // '/projectX' should NOT match root '/project'
    expect(e.isAllowed('/projectX/file.ts')).toBe(false);
  });
});
