/**
 * TDD: StartupBanner - CLI 启动横幅渲染器
 *
 * 测试覆盖：
 * 1. 渲染版本行（包含 claude-code v1.x）
 * 2. 渲染模型信息行
 * 3. 渲染权限模式行
 * 4. 渲染工作目录行
 * 5. 渲染会话 ID（截断显示）
 * 6. 渲染警告（只读模式、bypassPermissions 危险提示）
 * 7. compact 模式（只显示版本，无空行）
 * 8. 颜色禁用时输出纯文本
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  StartupBanner,
  BannerOptions,
  renderStartupBanner,
} from './startup_banner.js';

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────

describe('StartupBanner', () => {
  it('renders version in output', () => {
    const output = renderStartupBanner({ version: '1.2.3', model: 'claude-opus-4-5', permissionMode: 'default', cwd: '/home/user' });
    assert.ok(output.includes('1.2.3'));
  });

  it('renders model name', () => {
    const output = renderStartupBanner({ version: '1.0.0', model: 'claude-sonnet-4-5', permissionMode: 'default', cwd: '/tmp' });
    assert.ok(output.includes('claude-sonnet-4-5'));
  });

  it('renders permission mode', () => {
    const output = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'acceptEdits', cwd: '/tmp' });
    assert.ok(output.includes('acceptEdits'));
  });

  it('renders working directory', () => {
    const output = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'default', cwd: '/my/project' });
    assert.ok(output.includes('/my/project'));
  });

  it('renders truncated session id', () => {
    const output = renderStartupBanner({
      version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'default', cwd: '/tmp',
      sessionId: 'abc123def456ghi789',
    });
    assert.ok(output.includes('abc123'));
    assert.ok(!output.includes('abc123def456ghi789')); // full id not shown
  });

  it('shows bypassPermissions warning', () => {
    const output = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'bypassPermissions', cwd: '/tmp' });
    assert.ok(output.toLowerCase().includes('bypass') || output.toLowerCase().includes('warning') || output.toLowerCase().includes('danger'));
  });

  it('shows plan mode indicator', () => {
    const output = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'plan', cwd: '/tmp' });
    assert.ok(output.toLowerCase().includes('plan') || output.includes('read-only') || output.includes('readonly'));
  });

  it('compact mode produces shorter output', () => {
    const full = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'default', cwd: '/tmp' });
    const compact = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'default', cwd: '/tmp', compact: true });
    assert.ok(compact.length < full.length);
  });

  it('noColor mode strips ANSI codes', () => {
    const output = renderStartupBanner({ version: '1.0.0', model: 'claude-opus-4-5', permissionMode: 'default', cwd: '/tmp', noColor: true });
    // No ANSI escape sequences
    assert.ok(!/\x1b\[/.test(output));
  });

  it('StartupBanner class build() returns same as renderStartupBanner', () => {
    const opts: BannerOptions = { version: '2.0.0', model: 'claude-haiku', permissionMode: 'default', cwd: '/app' };
    const banner = new StartupBanner(opts);
    assert.equal(banner.build(), renderStartupBanner(opts));
  });
});
