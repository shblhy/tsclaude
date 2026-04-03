/**
 * Tests for ToolCallValidator
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolCallValidator } from './tool_call_validator.js';

describe('ToolCallValidator', () => {
  describe('validate', () => {
    it('returns valid for well-formed tool call', () => {
      const v = new ToolCallValidator();
      const result = v.validate({ name: 'read_file', input: { path: '/tmp/test' } });
      assert.equal(result.valid, true);
    });

    it('returns invalid when name is missing', () => {
      const v = new ToolCallValidator();
      const result = v.validate({ input: {} } as never);
      assert.equal(result.valid, false);
      assert.ok(result.error?.includes('name'));
    });

    it('returns invalid when name is empty string', () => {
      const v = new ToolCallValidator();
      const result = v.validate({ name: '', input: {} });
      assert.equal(result.valid, false);
    });

    it('returns invalid when input is missing', () => {
      const v = new ToolCallValidator();
      const result = v.validate({ name: 'tool' } as never);
      assert.equal(result.valid, false);
      assert.ok(result.error?.includes('input'));
    });

    it('returns invalid when input is not an object', () => {
      const v = new ToolCallValidator();
      const result = v.validate({ name: 'tool', input: 'string' as never });
      assert.equal(result.valid, false);
    });

    it('returns valid with empty input object', () => {
      const v = new ToolCallValidator();
      const result = v.validate({ name: 'tool', input: {} });
      assert.equal(result.valid, true);
    });
  });

  describe('isAllowedTool', () => {
    it('returns true when allowlist is empty (all allowed)', () => {
      const v = new ToolCallValidator();
      assert.equal(v.isAllowedTool('any_tool'), true);
    });

    it('returns true when tool is in allowlist', () => {
      const v = new ToolCallValidator(['read_file', 'write_file']);
      assert.equal(v.isAllowedTool('read_file'), true);
    });

    it('returns false when tool is not in allowlist', () => {
      const v = new ToolCallValidator(['read_file']);
      assert.equal(v.isAllowedTool('delete_file'), false);
    });
  });

  describe('validateAndCheck', () => {
    it('returns invalid when tool not allowed', () => {
      const v = new ToolCallValidator(['read_file']);
      const result = v.validateAndCheck({ name: 'delete_file', input: {} });
      assert.equal(result.valid, false);
      assert.ok(result.error?.includes('not allowed'));
    });

    it('returns valid when tool allowed and well-formed', () => {
      const v = new ToolCallValidator(['read_file']);
      const result = v.validateAndCheck({ name: 'read_file', input: { path: '/tmp' } });
      assert.equal(result.valid, true);
    });
  });
});
