import { describe, it, expect } from 'bun:test';
import { ConfigMerger } from './config_merger.js';

describe('ConfigMerger', () => {
  it('merges two configs with later taking precedence', () => {
    const base = { model: 'base-model', maxTurns: 5 };
    const override = { maxTurns: 10 };
    const result = ConfigMerger.merge(base, override);
    expect(result.model).toBe('base-model');
    expect(result.maxTurns).toBe(10);
  });

  it('deep merges nested objects', () => {
    const base = { mcpServers: { server1: { command: 'cmd1' } } };
    const override = { mcpServers: { server2: { command: 'cmd2' } } };
    const result = ConfigMerger.merge(base, override);
    expect(result.mcpServers).toEqual({
      server1: { command: 'cmd1' },
      server2: { command: 'cmd2' },
    });
  });

  it('merges multiple configs in order', () => {
    const configs = [
      { model: 'a', maxTurns: 1 },
      { maxTurns: 2, verbose: true },
      { model: 'c' },
    ];
    const result = ConfigMerger.mergeAll(configs);
    expect(result.model).toBe('c');
    expect(result.maxTurns).toBe(2);
    expect(result.verbose).toBe(true);
  });

  it('handles empty configs', () => {
    const result = ConfigMerger.mergeAll([{}, {}, {}]);
    expect(result).toEqual({});
  });
});
