/**
 * 测试：ToolDefinitionRegistry - 工具定义注册表
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { ToolDefinitionRegistry, type ToolDefinition } from './tool_definition_registry';

describe('ToolDefinitionRegistry', () => {
  let registry: ToolDefinitionRegistry;

  beforeEach(() => {
    registry = new ToolDefinitionRegistry();
  });

  it('should register tool definition', () => {
    const def: ToolDefinition = {
      name: 'read_file',
      description: 'Read file contents',
      inputSchema: { type: 'object', properties: { path: { type: 'string' } } },
    };

    registry.register(def);
    expect(registry.has('read_file')).toBe(true);
  });

  it('should get tool definition', () => {
    const def: ToolDefinition = {
      name: 'grep',
      description: 'Search in files',
      inputSchema: { type: 'object', properties: { pattern: { type: 'string' } } },
    };

    registry.register(def);
    const retrieved = registry.get('grep');
    expect(retrieved?.description).toBe('Search in files');
  });

  it('should list all tool names', () => {
    registry.register({ name: 'tool1', description: 'T1', inputSchema: {} });
    registry.register({ name: 'tool2', description: 'T2', inputSchema: {} });

    const names = registry.listNames();
    expect(names).toContain('tool1');
    expect(names).toContain('tool2');
  });

  it('should get all definitions', () => {
    registry.register({ name: 'a', description: 'A', inputSchema: {} });
    registry.register({ name: 'b', description: 'B', inputSchema: {} });

    const all = registry.getAll();
    expect(all).toHaveLength(2);
  });

  it('should unregister tool', () => {
    registry.register({ name: 'temp', description: 'Temp', inputSchema: {} });
    expect(registry.has('temp')).toBe(true);

    registry.unregister('temp');
    expect(registry.has('temp')).toBe(false);
  });
});
