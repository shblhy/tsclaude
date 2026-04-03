/**
 * TDD 测试：StartupFastPathRouter
 *
 * 对应 Claude Code 的启动路径快速分流策略：
 * 根据命令行参数将启动路径分流到最小加载路径，
 * 避免完整启动的 1.5-3 秒开销。
 *
 * 快速路径：
 *   --version         → version（仅输出版本，~0ms）
 *   --dump-system-prompt → dump（最小加载路径）
 *   --claude-in-chrome-mcp → mcp-server（独立 MCP 服务器）
 *   其他              → full（完整启动）
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StartupFastPathRouter, type StartupPath } from './startup_fast_path_router.js';

describe('StartupFastPathRouter', () => {
  // ── version path ──────────────────────────────────────────────────────────────

  it('routes --version to version path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--version']), 'version');
  });

  it('routes -v to version path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['-v']), 'version');
  });

  // ── dump-system-prompt path ───────────────────────────────────────────────────

  it('routes --dump-system-prompt to dump path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--dump-system-prompt']), 'dump');
  });

  it('routes --print-system-prompt to dump path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--print-system-prompt']), 'dump');
  });

  // ── mcp-server path ───────────────────────────────────────────────────────────

  it('routes --claude-in-chrome-mcp to mcp-server path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--claude-in-chrome-mcp']), 'mcp-server');
  });

  it('routes --mcp-server to mcp-server path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--mcp-server']), 'mcp-server');
  });

  // ── full path ─────────────────────────────────────────────────────────────────

  it('routes empty args to full path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve([]), 'full');
  });

  it('routes normal prompt to full path', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--model', 'claude-3-5-sonnet', '-p', 'hello']), 'full');
  });

  // ── priority ──────────────────────────────────────────────────────────────────

  it('version takes priority over other flags', () => {
    const router = new StartupFastPathRouter();
    assert.equal(router.resolve(['--version', '--model', 'claude-3-5-sonnet']), 'version');
  });

  // ── metadata ─────────────────────────────────────────────────────────────────

  it('metadata returns path description', () => {
    const router = new StartupFastPathRouter();
    const meta = router.metadata('version');
    assert.ok(typeof meta.description === 'string');
    assert.ok(meta.description.length > 0);
  });

  it('metadata indicates version path requires no module load', () => {
    const router = new StartupFastPathRouter();
    const meta = router.metadata('version');
    assert.equal(meta.requiresFullLoad, false);
  });

  it('metadata indicates full path requires full module load', () => {
    const router = new StartupFastPathRouter();
    const meta = router.metadata('full');
    assert.equal(meta.requiresFullLoad, true);
  });

  // ── known paths ───────────────────────────────────────────────────────────────

  it('knownPaths returns all available paths', () => {
    const router = new StartupFastPathRouter();
    const paths = router.knownPaths();
    assert.ok(paths.includes('version'));
    assert.ok(paths.includes('dump'));
    assert.ok(paths.includes('mcp-server'));
    assert.ok(paths.includes('full'));
  });
});
