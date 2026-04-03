import { describe, it, expect } from 'vitest';
import { expandEnvVarsInString } from './env_expansion';

describe('expandEnvVarsInString', () => {
  it('expands a known environment variable', () => {
    process.env['TEST_VAR_EXP'] = 'world';
    const { expanded, missingVars } = expandEnvVarsInString('hello ${TEST_VAR_EXP}');
    expect(expanded).toBe('hello world');
    expect(missingVars).toHaveLength(0);
    delete process.env['TEST_VAR_EXP'];
  });

  it('uses default value when variable is missing', () => {
    delete process.env['MISSING_VAR_EXP'];
    const { expanded, missingVars } = expandEnvVarsInString('val=${MISSING_VAR_EXP:-default123}');
    expect(expanded).toBe('val=default123');
    expect(missingVars).toHaveLength(0);
  });

  it('records missing variable when no default is provided', () => {
    delete process.env['NO_DEFAULT_VAR'];
    const { expanded, missingVars } = expandEnvVarsInString('${NO_DEFAULT_VAR}');
    expect(missingVars).toContain('NO_DEFAULT_VAR');
    // Original placeholder preserved
    expect(expanded).toBe('${NO_DEFAULT_VAR}');
  });

  it('expands multiple variables in one string', () => {
    process.env['EXP_A'] = 'foo';
    process.env['EXP_B'] = 'bar';
    const { expanded } = expandEnvVarsInString('${EXP_A}-${EXP_B}');
    expect(expanded).toBe('foo-bar');
    delete process.env['EXP_A'];
    delete process.env['EXP_B'];
  });

  it('returns string unchanged when no variables are referenced', () => {
    const { expanded, missingVars } = expandEnvVarsInString('no variables here');
    expect(expanded).toBe('no variables here');
    expect(missingVars).toHaveLength(0);
  });
});
