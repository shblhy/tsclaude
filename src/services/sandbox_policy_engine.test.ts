import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SandboxPolicyEngine } from './sandbox_policy_engine';

describe('SandboxPolicyEngine', () => {
  it('should allow reads under allowed paths', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: ['/tmp', '/home/user/project'],
      allowedWritePaths: [],
      allowNetwork: false,
    });
    assert.equal(engine.checkRead('/tmp/foo.txt'), true);
    assert.equal(engine.checkRead('/home/user/project/src/index.ts'), true);
  });

  it('should deny reads outside allowed paths', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: ['/tmp'],
      allowedWritePaths: [],
      allowNetwork: false,
    });
    assert.equal(engine.checkRead('/etc/passwd'), false);
    assert.equal(engine.checkRead('/home/user/.ssh/id_rsa'), false);
  });

  it('should allow writes under allowed write paths', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: ['/tmp'],
      allowedWritePaths: ['/tmp/output'],
      allowNetwork: false,
    });
    assert.equal(engine.checkWrite('/tmp/output/result.txt'), true);
  });

  it('should deny writes outside allowed write paths', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: ['/tmp'],
      allowedWritePaths: ['/tmp/output'],
      allowNetwork: false,
    });
    assert.equal(engine.checkWrite('/tmp/other/file.txt'), false);
  });

  it('should allow network when flag is true', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: [],
      allowedWritePaths: [],
      allowNetwork: true,
    });
    assert.equal(engine.checkNetwork('https://api.example.com'), true);
  });

  it('should deny network when flag is false', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: [],
      allowedWritePaths: [],
      allowNetwork: false,
    });
    assert.equal(engine.checkNetwork('https://api.example.com'), false);
  });

  it('should allow network to specific hosts when allowedHosts provided', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: [],
      allowedWritePaths: [],
      allowNetwork: true,
      allowedHosts: ['api.anthropic.com', 'api.github.com'],
    });
    assert.equal(engine.checkNetwork('https://api.anthropic.com/v1/messages'), true);
    assert.equal(engine.checkNetwork('https://malicious.example.com/steal'), false);
  });

  it('should build macOS sandbox profile string', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: ['/tmp'],
      allowedWritePaths: ['/tmp/output'],
      allowNetwork: false,
    });
    const profile = engine.buildMacOSSandboxProfile();
    assert.ok(profile.includes('(version 1)'));
    assert.ok(profile.includes('/tmp'));
  });

  it('should report violation reason on denial', () => {
    const engine = new SandboxPolicyEngine({
      allowedReadPaths: ['/tmp'],
      allowedWritePaths: [],
      allowNetwork: false,
    });
    const result = engine.evaluate({ type: 'read', path: '/etc/passwd' });
    assert.equal(result.allowed, false);
    assert.ok(result.reason.length > 0);
  });
});
