/**
 * MCP 单元测试 (Feature 370)
 *
 * 对应 Claude Code 的 MCP stdio 客户端
 * 测试 McpClient 状态管理和 McpToolAdapter 工具名生成。
 */
import { describe, it, expect } from 'vitest';
import { McpClient, McpToolAdapter } from './mcp.js';

describe('McpClient', () => {
  describe('initial state', () => {
    it('creates client with server name', () => {
      const client = new McpClient('test-server');
      expect(client).toBeDefined();
    });

    it('starts with empty tools list', () => {
      const client = new McpClient('test-server');
      expect(client.getTools()).toEqual([]);
    });
  });

  describe('disconnect', () => {
    it('disconnects without error when not connected', () => {
      const client = new McpClient('test-server');
      expect(() => client.disconnect()).not.toThrow();
    });
  });

  describe('getTools', () => {
    it('returns array initially', () => {
      const client = new McpClient('test-server');
      expect(Array.isArray(client.getTools())).toBe(true);
    });
  });

  describe('callTool when not connected', () => {
    it('returns error result when process not started', async () => {
      const client = new McpClient('test-server');
      const result = await client.callTool('some-tool', {});
      expect(result).toHaveProperty('content');
      expect(result).toHaveProperty('isError');
      expect(result.isError).toBe(true);
    });
  });
});

describe('McpToolAdapter', () => {
  const mockClient = new McpClient('my-server');

  const toolDef = {
    name: 'read_file',
    description: 'Read file contents',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string' },
      },
    },
  };

  describe('name generation', () => {
    it('generates name as mcp__serverName__toolName', () => {
      const adapter = new McpToolAdapter(mockClient, 'my-server', toolDef);
      expect(adapter.name).toBe('mcp__my-server__read_file');
    });

    it('handles different server names', () => {
      const adapter = new McpToolAdapter(mockClient, 'filesystem', { name: 'list_dir' });
      expect(adapter.name).toBe('mcp__filesystem__list_dir');
    });
  });

  describe('description', () => {
    it('uses toolDef description when provided', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', toolDef);
      expect(adapter.description).toBe('Read file contents');
    });

    it('falls back to generated description when not provided', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', { name: 'my-tool' });
      expect(adapter.description).toBeTruthy();
      expect(adapter.description).toContain('my-tool');
    });
  });

  describe('inputSchema', () => {
    it('uses toolDef inputSchema when provided', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', toolDef);
      expect(adapter.inputSchema).toEqual(toolDef.inputSchema);
    });

    it('returns default schema when not provided', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', { name: 'tool' });
      expect(adapter.inputSchema).toBeDefined();
    });
  });

  describe('isReadOnly and isConcurrencySafe', () => {
    it('isReadOnly returns false (MCP tools may have side effects)', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', toolDef);
      expect(adapter.isReadOnly()).toBe(false);
    });

    it('isConcurrencySafe returns false', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', toolDef);
      expect(adapter.isConcurrencySafe()).toBe(false);
    });
  });

  describe('describeAction', () => {
    it('includes server and tool name', () => {
      const adapter = new McpToolAdapter(mockClient, 'my-server', toolDef);
      const desc = adapter.describeAction({ path: '/test.txt' });
      expect(desc).toContain('my-server');
      expect(desc).toContain('read_file');
    });

    it('includes input summary', () => {
      const adapter = new McpToolAdapter(mockClient, 'server', toolDef);
      const desc = adapter.describeAction({ path: '/home/test.txt' });
      expect(desc).toContain('path');
    });
  });
});
