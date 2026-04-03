import { describe, it, expect } from 'bun:test';
import { ConfigValidator } from './config_validator.js';

describe('ConfigValidator', () => {
  it('validates valid config', () => {
    const config = {
      model: '[REDACTED]',
      maxTurns: 10,
      permissionMode: 'default' as const,
    };
    const result = ConfigValidator.validate(config);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects invalid model name', () => {
    const config = { model: '', maxTurns: 10 };
    const result = ConfigValidator.validate(config);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('rejects negative maxTurns', () => {
    const config = { model: '[REDACTED]', maxTurns: -1 };
    const result = ConfigValidator.validate(config);
    expect(result.valid).toBe(false);
  });

  it('rejects invalid permissionMode', () => {
    const config = { model: '[REDACTED]', permissionMode: 'invalid' };
    const result = ConfigValidator.validate(config);
    expect(result.valid).toBe(false);
  });

  it('validates temperature range', () => {
    expect(ConfigValidator.validate({ temperature: 0.5 }).valid).toBe(true);
    expect(ConfigValidator.validate({ temperature: -0.1 }).valid).toBe(false);
    expect(ConfigValidator.validate({ temperature: 1.1 }).valid).toBe(false);
  });
});
