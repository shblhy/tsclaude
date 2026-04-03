import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolUseBlockParser } from './tool_use_block_parser';

describe('ToolUseBlockParser', () => {
  it('should parse complete tool_use block', () => {
    const parser = new ToolUseBlockParser();
    const block = {
      type: 'tool_use',
      id: 'toolu_abc123',
      name: 'Read',
      input: { file_path: '/tmp/test.txt' },
    };
    const result = parser.parse(block);
    assert.equal(result.id, 'toolu_abc123');
    assert.equal(result.name, 'Read');
    assert.deepEqual(result.input, { file_path: '/tmp/test.txt' });
  });

  it('should accumulate input_json_delta for streaming tool use', () => {
    const parser = new ToolUseBlockParser();
    parser.startBlock({ type: 'tool_use', id: 'toolu_1', name: 'Bash', input: {} });
    parser.appendInputDelta('{"command"');
    parser.appendInputDelta(': "ls -la"}');
    const result = parser.finalize();
    assert.equal(result!.name, 'Bash');
    assert.deepEqual(result!.input, { command: 'ls -la' });
  });

  it('should return null when no block started', () => {
    const parser = new ToolUseBlockParser();
    assert.equal(parser.finalize(), null);
  });

  it('should detect incomplete JSON gracefully', () => {
    const parser = new ToolUseBlockParser();
    parser.startBlock({ type: 'tool_use', id: 'toolu_x', name: 'Edit', input: {} });
    parser.appendInputDelta('{"file_path": "/foo"');
    // Incomplete JSON
    assert.throws(() => parser.finalize(), /JSON/i);
  });

  it('should reset after finalize', () => {
    const parser = new ToolUseBlockParser();
    parser.startBlock({ type: 'tool_use', id: 'toolu_1', name: 'Read', input: {} });
    parser.appendInputDelta('{}');
    parser.finalize();
    assert.equal(parser.finalize(), null);
  });

  it('should validate required fields', () => {
    const parser = new ToolUseBlockParser();
    assert.throws(() => parser.parse({ type: 'tool_use', id: '', name: 'Read', input: {} }), /id/i);
    assert.throws(() => parser.parse({ type: 'tool_use', id: 'x', name: '', input: {} }), /name/i);
  });

  it('should report hasActiveBlock', () => {
    const parser = new ToolUseBlockParser();
    assert.equal(parser.hasActiveBlock(), false);
    parser.startBlock({ type: 'tool_use', id: 'toolu_1', name: 'Read', input: {} });
    assert.equal(parser.hasActiveBlock(), true);
  });

  it('should handle empty input object', () => {
    const parser = new ToolUseBlockParser();
    const result = parser.parse({ type: 'tool_use', id: 'toolu_2', name: 'ListFiles', input: {} });
    assert.deepEqual(result.input, {});
  });
});
