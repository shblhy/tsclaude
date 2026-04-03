import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ResponseParser } from './response_parser.js';

describe('ResponseParser', () => {
  describe('parse', () => {
    it('parses empty response with defaults', () => {
      const result = ResponseParser.parse({});
      assert.equal(result.id, '');
      assert.equal(result.text, '');
      assert.deepEqual(result.toolCalls, []);
      assert.equal(result.hasToolUse, false);
      assert.equal(result.stopReason, '');
      assert.equal(result.inputTokens, 0);
      assert.equal(result.outputTokens, 0);
    });

    it('extracts id', () => {
      const result = ResponseParser.parse({ id: 'msg_abc123' });
      assert.equal(result.id, 'msg_abc123');
    });

    it('extracts text from single text block', () => {
      const result = ResponseParser.parse({
        content: [{ type: 'text', text: 'Hello world' }],
      });
      assert.equal(result.text, 'Hello world');
    });

    it('concatenates multiple text blocks', () => {
      const result = ResponseParser.parse({
        content: [
          { type: 'text', text: 'Hello' },
          { type: 'text', text: ' world' },
        ],
      });
      assert.equal(result.text, 'Hello world');
    });

    it('extracts stop_reason', () => {
      const result = ResponseParser.parse({ stop_reason: 'end_turn' });
      assert.equal(result.stopReason, 'end_turn');
    });

    it('extracts usage tokens', () => {
      const result = ResponseParser.parse({
        usage: { input_tokens: 100, output_tokens: 50 },
      });
      assert.equal(result.inputTokens, 100);
      assert.equal(result.outputTokens, 50);
    });

    it('hasToolUse true when tool_use block present', () => {
      const result = ResponseParser.parse({
        content: [
          { type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'ls' } },
        ],
      });
      assert.equal(result.hasToolUse, true);
    });

    it('hasToolUse false when only text blocks', () => {
      const result = ResponseParser.parse({
        content: [{ type: 'text', text: 'no tools' }],
      });
      assert.equal(result.hasToolUse, false);
    });

    it('extracts tool calls', () => {
      const result = ResponseParser.parse({
        content: [
          { type: 'tool_use', id: 'tool_1', name: 'Read', input: { file_path: '/foo' } },
        ],
      });
      assert.equal(result.toolCalls.length, 1);
      assert.equal(result.toolCalls[0]!.id, 'tool_1');
      assert.equal(result.toolCalls[0]!.name, 'Read');
      assert.deepEqual(result.toolCalls[0]!.input, { file_path: '/foo' });
    });

    it('extracts multiple tool calls', () => {
      const result = ResponseParser.parse({
        content: [
          { type: 'tool_use', id: 't1', name: 'Read', input: {} },
          { type: 'tool_use', id: 't2', name: 'Write', input: {} },
        ],
      });
      assert.equal(result.toolCalls.length, 2);
    });

    it('mixed content: text and tool_use', () => {
      const result = ResponseParser.parse({
        content: [
          { type: 'text', text: 'Let me read the file.' },
          { type: 'tool_use', id: 't1', name: 'Read', input: { file_path: '/foo' } },
        ],
      });
      assert.equal(result.text, 'Let me read the file.');
      assert.equal(result.toolCalls.length, 1);
      assert.equal(result.hasToolUse, true);
    });
  });

  describe('extractText', () => {
    it('returns empty string for empty blocks', () => {
      assert.equal(ResponseParser.extractText([]), '');
    });

    it('ignores non-text blocks', () => {
      const blocks = [
        { type: 'tool_use', id: 't1', name: 'Bash' },
        { type: 'text', text: 'hello' },
      ];
      assert.equal(ResponseParser.extractText(blocks), 'hello');
    });

    it('ignores blocks without text property', () => {
      const blocks = [{ type: 'text' }]; // no text field
      assert.equal(ResponseParser.extractText(blocks), '');
    });
  });

  describe('extractToolCalls', () => {
    it('returns empty array for no tool_use blocks', () => {
      const blocks = [{ type: 'text', text: 'hi' }];
      assert.deepEqual(ResponseParser.extractToolCalls(blocks), []);
    });

    it('fills missing id/name with empty string', () => {
      const blocks = [{ type: 'tool_use' }];
      const calls = ResponseParser.extractToolCalls(blocks);
      assert.equal(calls[0]!.id, '');
      assert.equal(calls[0]!.name, '');
    });

    it('fills missing input with empty object', () => {
      const blocks = [{ type: 'tool_use', id: 't1', name: 'Bash' }];
      const calls = ResponseParser.extractToolCalls(blocks);
      assert.deepEqual(calls[0]!.input, {});
    });

    it('type is always tool_use', () => {
      const blocks = [{ type: 'tool_use', id: 't1', name: 'Bash', input: {} }];
      const calls = ResponseParser.extractToolCalls(blocks);
      assert.equal(calls[0]!.type, 'tool_use');
    });
  });
});
