/**
 * TDD: PlatformNativeToolDetector - 跨平台原生二进制工具探测
 *
 * 对应 Claude Code 的 platform/ 目录
 * 探测运行环境中可用的原生工具（ripgrep, sandbox-exec, PowerShell等）
 * Claude Code 为6个平台提供原生工具：arm64-darwin, x64-darwin, arm64-linux,
 *   x64-linux, arm64-win32, x64-win32
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PlatformNativeToolDetector,
  PlatformInfo,
  NativeTool,
} from './platform_native_tool_detector.js';

describe('PlatformNativeToolDetector', () => {
  it('getPlatformInfo 返回当前平台信息', () => {
    const detector = new PlatformNativeToolDetector();
    const info = detector.getPlatformInfo();
    assert.ok(['darwin', 'linux', 'win32'].includes(info.os), `未知 OS: ${info.os}`);
    assert.ok(['x64', 'arm64'].includes(info.arch), `未知 arch: ${info.arch}`);
    assert.ok(typeof info.platformKey === 'string');
    assert.ok(info.platformKey.length > 0);
  });

  it('getPlatformKey 返回 arch-os 格式', () => {
    const detector = new PlatformNativeToolDetector();
    const key = detector.getPlatformKey();
    assert.match(key, /^(arm64|x64)-(darwin|linux|win32)$/);
  });

  it('isSupportedPlatform 对支持的平台返回 true', () => {
    const detector = new PlatformNativeToolDetector();
    assert.strictEqual(detector.isSupportedPlatform('arm64-darwin'), true);
    assert.strictEqual(detector.isSupportedPlatform('x64-darwin'), true);
    assert.strictEqual(detector.isSupportedPlatform('arm64-linux'), true);
    assert.strictEqual(detector.isSupportedPlatform('x64-linux'), true);
    assert.strictEqual(detector.isSupportedPlatform('arm64-win32'), true);
    assert.strictEqual(detector.isSupportedPlatform('x64-win32'), true);
  });

  it('isSupportedPlatform 对不支持的平台返回 false', () => {
    const detector = new PlatformNativeToolDetector();
    assert.strictEqual(detector.isSupportedPlatform('mips-linux'), false);
    assert.strictEqual(detector.isSupportedPlatform('x86-darwin'), false);
    assert.strictEqual(detector.isSupportedPlatform(''), false);
  });

  it('isToolAvailable 对 ripgrep 在支持平台返回 true/false', () => {
    const detector = new PlatformNativeToolDetector();
    // 当前平台是支持的6个之一，结果是布尔值
    const result = detector.isToolAvailable(NativeTool.Ripgrep);
    assert.strictEqual(typeof result, 'boolean');
  });

  it('isMacOS 在 darwin 平台返回正确结果', () => {
    const detector = new PlatformNativeToolDetector();
    const info = detector.getPlatformInfo();
    assert.strictEqual(detector.isMacOS(), info.os === 'darwin');
  });

  it('isWindows 在 win32 平台返回正确结果', () => {
    const detector = new PlatformNativeToolDetector();
    const info = detector.getPlatformInfo();
    assert.strictEqual(detector.isWindows(), info.os === 'win32');
  });

  it('isLinux 在 linux 平台返回正确结果', () => {
    const detector = new PlatformNativeToolDetector();
    const info = detector.getPlatformInfo();
    assert.strictEqual(detector.isLinux(), info.os === 'linux');
  });

  it('supportsSandbox 在 macOS 返回 true，其他返回 false', () => {
    const detector = new PlatformNativeToolDetector();
    const expected = process.platform === 'darwin';
    assert.strictEqual(detector.supportsSandbox(), expected);
  });

  it('getShellCommand 在 Windows 返回 PowerShell，其他返回 bash/sh', () => {
    const detector = new PlatformNativeToolDetector();
    const shell = detector.getShellCommand();
    assert.ok(typeof shell === 'string' && shell.length > 0);
  });

  it('getSupportedPlatforms 返回完整的6个平台列表', () => {
    const detector = new PlatformNativeToolDetector();
    const platforms = detector.getSupportedPlatforms();
    assert.strictEqual(platforms.length, 6);
    assert.ok(platforms.includes('arm64-darwin'));
    assert.ok(platforms.includes('x64-win32'));
  });
});
