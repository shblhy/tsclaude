import { describe, it, expect } from 'vitest';
import { MCPToolAdapter, MCPToolDefinition } from './mcp_tool_adapter.js';

describe('MCPToolAdapter', () => {
  it('should format MCP tool name with server prefix', () => {
    const adapter = new MCPToolAdapter('my-server');
    expect(adapter.formatToolName('get_file')).toBe('mcp__my-server__get_file');
  });

  it('should parse server and tool from MCP tool name', () => {
    const adapter = new MCPToolAdapter('my-server');
    const parsed = adapter.parseToolName('mcp__my-server__get_file');
    expect(parsed).toEqual({ server: 'my-server', tool: 'get_file' });
  });

  it('should return null for non-MCP tool name', () => {
    const adapter = new MCPToolAdapter('my-server');
    expect(adapter.parseToolName('Read')).toBeNull();
    expect(adapter.parseToolName('Bash')).toBeNull();
  });

  it('should detect if a name is an MCP tool', () => {
    const adapter = new MCPToolAdapter('s');
    expect(adapter.isMCPTool('mcp__server__tool')).toBe(true);
    expect(adapter.isMCPTool('Read')).toBe(false);
  });

  it('should convert MCP tool definition to API format', () => {
    const adapter = new MCPToolAdapter('test-server');
    const mcpDef: MCPToolDefinition = {
      name: 'search_files',
      description: 'Search in files',
      inputSchema: { type: 'object', properties: { query: { type: 'string' } } },
    };
    const apiTool = adapter.toAPIFormat(mcpDef);
    expect(apiTool.name).toBe('mcp__test-server__search_files');
    expect(apiTool.description).toBe('Search in files');
    expect(apiTool.input_schema).toBeDefined();
  });

  it('should handle missing description in MCP tool', () => {
    const adapter = new MCPToolAdapter('srv');
    const mcpDef: MCPToolDefinition = { name: 'ping' };
    const apiTool = adapter.toAPIFormat(mcpDef);
    expect(apiTool.description).toBe('');
  });

  it('should use empty schema when inputSchema missing', () => {
    const adapter = new MCPToolAdapter('srv');
    const mcpDef: MCPToolDefinition = { name: 'do_thing', description: 'Does a thing' };
    const apiTool = adapter.toAPIFormat(mcpDef);
    expect(apiTool.input_schema).toEqual({ type: 'object', properties: {} });
  });

  it('should batch convert multiple MCP tool defs', () => {
    const adapter = new MCPToolAdapter('srv');
    const defs: MCPToolDefinition[] = [
      { name: 'a', description: 'A' },
      { name: 'b', description: 'B' },
    ];
    const result = adapter.toAPIFormatAll(defs);
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe('mcp__srv__a');
    expect(result[1].name).toBe('mcp__srv__b');
  });

  it('should sanitize server name in tool prefix', () => {
    const adapter = new MCPToolAdapter('My Server');
    expect(adapter.formatToolName('tool')).toBe('mcp__My Server__tool');
  });

  it('should extract tool name without server prefix', () => {
    const adapter = new MCPToolAdapter('srv');
    expect(adapter.extractToolName('mcp__srv__my_tool')).toBe('my_tool');
    expect(adapter.extractToolName('RegularTool')).toBeNull();
  });
});
