/**
 * ToolCallParser 测试
 *
 * 测试工具调用解析器
 */

import { ToolCallParser } from './tool_call_parser';

describe('ToolCallParser', () => {
  it('should create parser', () => {
    const parser = new ToolCallParser();
    expect(parser).toBeDefined();
  });

  it('should parse tool use block', () => {
    const parser = new ToolCallParser();
    const block = {
      type: 'tool_use',
      id: 'tool_123',
      name: 'read_file',
      input: { path: '/test.txt' },
    };

    const result = parser.parse(block);

    expect(result).toEqual({
      id: 'tool_123',
      name: 'read_file',
      input: { path: '/test.txt' },
    });
  });

  it('should return null for non-tool block', () => {
    const parser = new ToolCallParser();
    const block = {
      type: 'text',
      text: 'Hello',
    };

    const result = parser.parse(block);

    expect(result).toBeNull();
  });

  it('should validate tool call structure', () => {
    const parser = new ToolCallParser();
    const valid = parser.validate({
      id: 'tool_123',
      name: 'read_file',
      input: {},
    });

    expect(valid).toBe(true);
  });

  it('should reject invalid tool call', () => {
    const parser = new ToolCallParser();
    const valid = parser.validate({
      id: 'tool_123',
      name: '',
      input: {},
    });

    expect(valid).toBe(false);
  });

  it('should extract tool calls from content blocks', () => {
    const parser = new ToolCallParser();
    const blocks = [
      { type: 'text', text: 'Let me read the file' },
      { type: 'tool_use', id: 'tool_1', name: 'read_file', input: { path: '/a.txt' } },
      { type: 'tool_use', id: 'tool_2', name: 'write_file', input: { path: '/b.txt' } },
    ];

    const calls = parser.extractAll(blocks);

    expect(calls).toHaveLength(2);
    expect(calls[0].name).toBe('read_file');
    expect(calls[1].name).toBe('write_file');
  });
});
