import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigValidator } from './config_validator.ts';

const validConfig = {
  model: 'claude-sonnet-4-6',
  cwd: '/workspace',
  maxTurns: 10,
  permissionMode: 'default',
  noTools: false,
  mcpServers: {},
  autoCompactThreshold: 0.8,
  verbose: false,
  hooks: {},
};

describe('ConfigValidator.validate', () => {
  it('accepts a valid config', () => {
    const result = ConfigValidator.validate(validConfig);
    assert.equal(result.valid, true);
    assert.equal(result.errors.length, 0);
  });

  it('rejects null', () => {
    const result = ConfigValidator.validate(null);
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
  });

  it('rejects non-object', () => {
    const result = ConfigValidator.validate('not an object');
    assert.equal(result.valid, false);
  });

  it('rejects missing required field', () => {
    const cfg = { ...validConfig };
    delete (cfg as any).model;
    const result = ConfigValidator.validate(cfg);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('model')));
  });

  it('rejects empty model string', () => {
    const result = ConfigValidator.validate({ ...validConfig, model: '' });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('model')));
  });

  it('rejects empty cwd string', () => {
    const result = ConfigValidator.validate({ ...validConfig, cwd: '' });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('cwd')));
  });

  it('rejects maxTurns < 1', () => {
    const result = ConfigValidator.validate({ ...validConfig, maxTurns: 0 });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('maxTurns')));
  });

  it('rejects invalid permissionMode', () => {
    const result = ConfigValidator.validate({ ...validConfig, permissionMode: 'foobar' });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('permissionMode')));
  });

  it('accepts valid permissionMode values', () => {
    for (const mode of ['default', 'plan', 'bypassPermissions']) {
      const result = ConfigValidator.validate({ ...validConfig, permissionMode: mode });
      assert.equal(result.valid, true, `mode "${mode}" should be valid`);
    }
  });

  it('rejects temperature out of range', () => {
    const result = ConfigValidator.validate({ ...validConfig, temperature: 2.0 });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('temperature')));
  });

  it('accepts temperature = 0.7', () => {
    const result = ConfigValidator.validate({ ...validConfig, temperature: 0.7 });
    assert.equal(result.valid, true);
  });

  it('rejects mcpServers entry missing command', () => {
    const result = ConfigValidator.validate({
      ...validConfig,
      mcpServers: { myServer: { args: ['--flag'] } },
    });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('myServer')));
  });

  it('accepts valid mcpServers entry', () => {
    const result = ConfigValidator.validate({
      ...validConfig,
      mcpServers: { myServer: { command: 'node', args: ['server.js'], env: { PORT: '3000' } } },
    });
    assert.equal(result.valid, true);
  });

  it('warns on unknown keys', () => {
    const result = ConfigValidator.validate({ ...validConfig, unknownKey: 'value' });
    assert.ok(result.warnings.some(w => w.includes('unknownKey')));
  });
});

describe('ConfigValidator.formatErrors', () => {
  it('returns valid message for clean config', () => {
    const result = ConfigValidator.validate(validConfig);
    const msg = ConfigValidator.formatErrors(result);
    assert.ok(msg.includes('有效'));
  });

  it('returns error list for invalid config', () => {
    const result = ConfigValidator.validate(null);
    const msg = ConfigValidator.formatErrors(result);
    assert.ok(msg.length > 0);
  });
});
