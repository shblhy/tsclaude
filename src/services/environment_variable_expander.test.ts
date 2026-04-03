import { describe, it, expect } from 'vitest';
import { EnvironmentVariableExpander } from './environment_variable_expander';

describe('EnvironmentVariableExpander', () => {
  const env = { HOME: '/home/user', USER: 'alice', EMPTY: '' };

  it('expands $VAR syntax', () => {
    const ex = new EnvironmentVariableExpander(env);
    expect(ex.expand('Hello $USER!')).toBe('Hello alice!');
  });

  it('expands ${VAR} syntax', () => {
    const ex = new EnvironmentVariableExpander(env);
    expect(ex.expand('path: ${HOME}/docs')).toBe('path: /home/user/docs');
  });

  it('expands multiple variables in one string', () => {
    const ex = new EnvironmentVariableExpander(env);
    expect(ex.expand('$USER at $HOME')).toBe('alice at /home/user');
  });

  it('leaves unknown variables as empty string by default', () => {
    const ex = new EnvironmentVariableExpander(env);
    expect(ex.expand('$UNKNOWN_VAR')).toBe('');
  });

  it('preserves unknown variables when keepUnknown is true', () => {
    const ex = new EnvironmentVariableExpander(env, { keepUnknown: true });
    expect(ex.expand('$UNKNOWN_VAR')).toBe('$UNKNOWN_VAR');
  });

  it('expands empty variable to empty string', () => {
    const ex = new EnvironmentVariableExpander(env);
    expect(ex.expand('[$EMPTY]')).toBe('[]');
  });

  it('does not expand escaped \\$VAR', () => {
    const ex = new EnvironmentVariableExpander(env);
    expect(ex.expand('\\$HOME')).toBe('$HOME');
  });

  it('expandAll processes an array of strings', () => {
    const ex = new EnvironmentVariableExpander(env);
    const result = ex.expandAll(['$USER', '${HOME}/bin']);
    expect(result).toEqual(['alice', '/home/user/bin']);
  });

  it('expandObject processes string values in an object', () => {
    const ex = new EnvironmentVariableExpander(env);
    const result = ex.expandObject({ greeting: 'Hello $USER', path: '${HOME}/.config' });
    expect(result.greeting).toBe('Hello alice');
    expect(result.path).toBe('/home/user/.config');
  });

  it('usedVariables returns list of variables that were substituted', () => {
    const ex = new EnvironmentVariableExpander(env);
    ex.expand('$USER lives at $HOME');
    const used = ex.usedVariables();
    expect(used).toContain('USER');
    expect(used).toContain('HOME');
  });
});
