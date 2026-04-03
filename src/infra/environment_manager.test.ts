import { describe, it, expect, beforeEach } from 'bun:test';
import { EnvironmentManager } from './environment_manager.js';

describe('EnvironmentManager', () => {
  let manager: EnvironmentManager;

  beforeEach(() => {
    manager = new EnvironmentManager();
  });

  it('gets environment variable', () => {
    process.env.TEST_ENV_VAR = 'test_value';
    expect(manager.get('TEST_ENV_VAR')).toBe('test_value');
  });

  it('returns default when variable not set', () => {
    delete process.env.NONEXISTENT_VAR;
    expect(manager.get('NONEXISTENT_VAR', 'default')).toBe('default');
  });

  it('checks if variable exists', () => {
    process.env.EXISTING_VAR = 'yes';
    expect(manager.has('EXISTING_VAR')).toBe(true);
    delete process.env.MISSING_VAR;
    expect(manager.has('MISSING_VAR')).toBe(false);
  });

  it('gets required variable or throws', () => {
    process.env.REQUIRED_VAR = 'required_value';
    expect(manager.require('REQUIRED_VAR')).toBe('required_value');
  });

  it('throws for missing required variable', () => {
    delete process.env.MISSING_REQUIRED;
    expect(() => manager.require('MISSING_REQUIRED')).toThrow();
  });

  it('returns boolean from truthy string', () => {
    process.env.FLAG_VAR = '1';
    expect(manager.getBool('FLAG_VAR')).toBe(true);
    process.env.FLAG_VAR = 'false';
    expect(manager.getBool('FLAG_VAR')).toBe(false);
  });
});
