/**
 * TDD 测试：PlatformCapabilityDetector
 * 探测当前平台的沙箱、容器、OS 能力
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PlatformCapabilityDetector,
  type PlatformCapabilities,
} from './platform_capability_detector.js';

describe('PlatformCapabilityDetector', () => {
  const detector = new PlatformCapabilityDetector();

  // ── detect ──────────────────────────────────────────────────────────────────

  it('detect: returns PlatformCapabilities object', () => {
    const caps = detector.detect();
    assert.ok(typeof caps === 'object');
    assert.ok('os' in caps);
    assert.ok('arch' in caps);
    assert.ok('hasSandboxExec' in caps);
    assert.ok('isContainer' in caps);
    assert.ok('hasDockerSocket' in caps);
    assert.ok('nodeVersion' in caps);
  });

  it('detect: os is one of darwin/linux/win32/unknown', () => {
    const caps = detector.detect();
    assert.ok(['darwin', 'linux', 'win32', 'unknown'].includes(caps.os));
  });

  it('detect: arch is string', () => {
    const caps = detector.detect();
    assert.ok(typeof caps.arch === 'string');
    assert.ok(caps.arch.length > 0);
  });

  it('detect: nodeVersion matches process.version format', () => {
    const caps = detector.detect();
    assert.match(caps.nodeVersion, /^v\d+\.\d+/);
  });

  it('detect: hasSandboxExec is boolean', () => {
    const caps = detector.detect();
    assert.ok(typeof caps.hasSandboxExec === 'boolean');
  });

  it('detect: isContainer is boolean', () => {
    const caps = detector.detect();
    assert.ok(typeof caps.isContainer === 'boolean');
  });

  // ── sandboxMode ─────────────────────────────────────────────────────────────

  it('sandboxMode: returns off when no sandbox available', () => {
    const caps: PlatformCapabilities = {
      os: 'linux', arch: 'x64', hasSandboxExec: false,
      isContainer: false, hasDockerSocket: false, nodeVersion: 'v20.0.0',
    };
    assert.equal(detector.sandboxMode(caps, 'auto'), 'off');
  });

  it('sandboxMode: returns sandbox-exec when darwin and hasSandboxExec', () => {
    const caps: PlatformCapabilities = {
      os: 'darwin', arch: 'arm64', hasSandboxExec: true,
      isContainer: false, hasDockerSocket: false, nodeVersion: 'v20.0.0',
    };
    assert.equal(detector.sandboxMode(caps, 'auto'), 'sandbox-exec');
  });

  it('sandboxMode: respects always override regardless of capability', () => {
    const caps: PlatformCapabilities = {
      os: 'linux', arch: 'x64', hasSandboxExec: false,
      isContainer: false, hasDockerSocket: false, nodeVersion: 'v20.0.0',
    };
    // 'always' requested but not available → still 'off' (cannot force unavailable)
    assert.equal(detector.sandboxMode(caps, 'always'), 'off');
  });

  it('sandboxMode: linux with isContainer returns container-sandbox', () => {
    const caps: PlatformCapabilities = {
      os: 'linux', arch: 'x64', hasSandboxExec: false,
      isContainer: true, hasDockerSocket: false, nodeVersion: 'v20.0.0',
    };
    assert.equal(detector.sandboxMode(caps, 'auto'), 'container-sandbox');
  });

  // ── summary ─────────────────────────────────────────────────────────────────

  it('summary: returns non-empty string', () => {
    const caps = detector.detect();
    const s = detector.summary(caps);
    assert.ok(typeof s === 'string');
    assert.ok(s.length > 0);
    assert.ok(s.includes(caps.os));
  });
});
