import { describe, it, expect, beforeEach } from 'bun:test';
import { PluginRegistry } from './plugin_registry.js';

describe('PluginRegistry', () => {
  let registry: PluginRegistry;

  beforeEach(() => {
    registry = new PluginRegistry();
  });

  it('starts with empty registry', () => {
    expect(registry.list()).toEqual([]);
    expect(registry.size).toBe(0);
  });

  it('registers a plugin', () => {
    registry.register({ name: 'my-plugin', version: '1.0.0', type: 'tool' });
    expect(registry.size).toBe(1);
    expect(registry.has('my-plugin')).toBe(true);
  });

  it('retrieves registered plugin by name', () => {
    registry.register({ name: 'test', version: '1.0.0', type: 'extension', description: 'A test' });
    const plugin = registry.get('test');
    expect(plugin?.description).toBe('A test');
  });

  it('unregisters plugin', () => {
    registry.register({ name: 'temp', version: '1.0.0', type: 'tool' });
    registry.unregister('temp');
    expect(registry.has('temp')).toBe(false);
  });

  it('lists plugins by type', () => {
    registry.register({ name: 'tool1', version: '1.0.0', type: 'tool' });
    registry.register({ name: 'fmt1', version: '1.0.0', type: 'formatter' });
    registry.register({ name: 'tool2', version: '1.0.0', type: 'tool' });
    expect(registry.listByType('tool').length).toBe(2);
  });

  it('prevents duplicate registration', () => {
    registry.register({ name: 'dup', version: '1.0.0', type: 'tool' });
    expect(() => registry.register({ name: 'dup', version: '2.0.0', type: 'tool' })).toThrow();
  });
});
