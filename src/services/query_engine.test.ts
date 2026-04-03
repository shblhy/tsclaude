/**
 * QueryEngine 工具函数单元测试
 * TDD: 先写测试
 *
 * 测试 query_engine 中可独立测试的纯函数：
 * - truncateToolOutput
 * - chunkToJsonLine
 * - UsageInfo / ToolCallInfo / AskUserRequest 构造
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  truncateToolOutput,
  chunkToJsonLine,
  UsageInfo,
  ToolCallInfo,
  AskUserRequest,
} from './query_engine.js';

describe('truncateToolOutput', () => {
  it('returns short content unchanged', () => {
    const content = 'hello world';
    assert.equal(truncateToolOutput(content), content);
  });

  it('truncates content exceeding 8000 chars', () => {
    const long = 'x'.repeat(10000);
    const result = truncateToolOutput(long);
    assert.ok(result.length < 10000);
    assert.ok(result.includes('[输出已截断'));
  });

  it('includes original char count in truncation notice', () => {
    const long = 'a'.repeat(10000);
    const result = truncateToolOutput(long);
    assert.ok(result.includes('10000'));
  });
});

describe('chunkToJsonLine', () => {
  describe('string chunk', () => {
    it('serializes text chunk to JSON', () => {
      const line = chunkToJsonLine('hello');
      const obj = JSON.parse(line);
      assert.equal(obj.type, 'text');
      assert.equal(obj.text, 'hello');
    });
  });

  describe('UsageInfo chunk', () => {
    it('serializes usage info to JSON', () => {
      const usage = new UsageInfo(100, 50, 10, 5);
      const line = chunkToJsonLine(usage);
      const obj = JSON.parse(line);
      assert.equal(obj.type, 'usage');
      assert.equal(obj.input_tokens, 100);
      assert.equal(obj.output_tokens, 50);
      assert.equal(obj.cache_read_tokens, 10);
      assert.equal(obj.cache_creation_tokens, 5);
    });

    it('defaults cache tokens to 0', () => {
      const usage = new UsageInfo(200, 80);
      const line = chunkToJsonLine(usage);
      const obj = JSON.parse(line);
      assert.equal(obj.cache_read_tokens, 0);
      assert.equal(obj.cache_creation_tokens, 0);
    });
  });

  describe('ToolCallInfo chunk', () => {
    it('serializes tool start event', () => {
      const info = new ToolCallInfo('ReadFile', { path: '/a.ts' }, 'start');
      const line = chunkToJsonLine(info);
      const obj = JSON.parse(line);
      assert.equal(obj.type, 'tool_use');
      assert.equal(obj.name, 'ReadFile');
      assert.equal(obj.phase, 'start');
      assert.deepEqual(obj.input, { path: '/a.ts' });
    });

    it('serializes tool end event with result', () => {
      const info = new ToolCallInfo('ReadFile', { path: '/a.ts' }, 'end', 'file content', false);
      const line = chunkToJsonLine(info);
      const obj = JSON.parse(line);
      assert.equal(obj.result, 'file content');
      assert.equal(obj.is_error, false);
    });
  });

  describe('AskUserRequest chunk', () => {
    it('serializes ask user request', () => {
      const req = new AskUserRequest('ask-1', 'Do you want to continue?');
      const line = chunkToJsonLine(req);
      const obj = JSON.parse(line);
      assert.equal(obj.type, 'ask_user');
      assert.equal(obj.id, 'ask-1');
      assert.equal(obj.question, 'Do you want to continue?');
    });

    it('includes options when provided', () => {
      const options = [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }];
      const req = new AskUserRequest('ask-2', 'Continue?', options);
      const line = chunkToJsonLine(req);
      const obj = JSON.parse(line);
      assert.equal(obj.options.length, 2);
      assert.equal(obj.options[0].label, 'Yes');
    });
  });
});

describe('UsageInfo', () => {
  it('stores token counts', () => {
    const u = new UsageInfo(300, 150, 20, 10);
    assert.equal(u.inputTokens, 300);
    assert.equal(u.outputTokens, 150);
    assert.equal(u.cacheReadTokens, 20);
    assert.equal(u.cacheCreationTokens, 10);
  });
});
