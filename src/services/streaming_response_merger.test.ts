/**
 * TDD: StreamingResponseMerger - 流式响应合并器
 *
 * 对应 Claude Code 的 stream_assembler.ts：
 * - 将 SSE 流式 delta 事件合并为完整的消息内容
 * - 支持 text_delta、thinking_delta、tool_use_delta 合并
 * - 跟踪合并后每个 block 的类型和内容
 * - 提供合并完成后的最终消息结构
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { StreamingResponseMerger } from './streaming_response_merger.js';

describe('StreamingResponseMerger', () => {
  let merger: StreamingResponseMerger;

  beforeEach(() => {
    merger = new StreamingResponseMerger();
  });

  describe('text delta merging', () => {
    it('merges single text delta', () => {
      merger.push({ type: 'text_delta', text: 'Hello' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].type, 'text');
      assert.equal(blocks[0].content, 'Hello');
    });

    it('merges multiple text deltas into single block', () => {
      merger.push({ type: 'text_delta', text: 'Hello' });
      merger.push({ type: 'text_delta', text: ', ' });
      merger.push({ type: 'text_delta', text: 'world' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].content, 'Hello, world');
    });
  });

  describe('thinking delta merging', () => {
    it('merges thinking deltas into separate block', () => {
      merger.push({ type: 'thinking_delta', thinking: 'Step 1: ' });
      merger.push({ type: 'thinking_delta', thinking: 'Analyze the input' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].type, 'thinking');
      assert.equal(blocks[0].content, 'Step 1: Analyze the input');
    });
  });

  describe('tool use merging', () => {
    it('creates tool_use block on tool_use_start', () => {
      merger.push({ type: 'tool_use_start', name: 'Bash', id: 'tu_1' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].type, 'tool_use');
      assert.equal(blocks[0].name, 'Bash');
      assert.equal(blocks[0].id, 'tu_1');
    });

    it('merges tool_use_delta into current tool block', () => {
      merger.push({ type: 'tool_use_start', name: 'Bash', id: 'tu_1' });
      merger.push({ type: 'tool_use_delta', partial_json: '{"cmd":"' });
      merger.push({ type: 'tool_use_delta', partial_json: 'ls"}' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].content, '{"cmd":"ls"}');
    });
  });

  describe('mixed block types', () => {
    it('creates separate blocks for thinking then text', () => {
      merger.push({ type: 'thinking_delta', thinking: 'I need to think...' });
      merger.push({ type: 'text_delta', text: 'Here is my answer.' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 2);
      assert.equal(blocks[0].type, 'thinking');
      assert.equal(blocks[1].type, 'text');
    });

    it('handles text then tool_use then text', () => {
      merger.push({ type: 'text_delta', text: 'Running command: ' });
      merger.push({ type: 'tool_use_start', name: 'Bash', id: 'tu_1' });
      merger.push({ type: 'tool_use_delta', partial_json: '{"cmd":"ls"}' });
      merger.push({ type: 'text_delta', text: 'Done.' });
      const blocks = merger.getBlocks();
      assert.equal(blocks.length, 3);
      assert.equal(blocks[0].type, 'text');
      assert.equal(blocks[1].type, 'tool_use');
      assert.equal(blocks[2].type, 'text');
    });
  });

  describe('reset', () => {
    it('clears all blocks', () => {
      merger.push({ type: 'text_delta', text: 'Hello' });
      merger.reset();
      assert.equal(merger.getBlocks().length, 0);
    });
  });

  describe('stats', () => {
    it('totalTextLength returns merged text length', () => {
      merger.push({ type: 'text_delta', text: 'Hello, ' });
      merger.push({ type: 'text_delta', text: 'world' });
      assert.equal(merger.totalTextLength, 12);
    });

    it('hasToolUse returns true when tool blocks exist', () => {
      merger.push({ type: 'tool_use_start', name: 'Bash', id: 'tu_1' });
      assert.equal(merger.hasToolUse, true);
    });

    it('hasToolUse returns false for text-only', () => {
      merger.push({ type: 'text_delta', text: 'Hello' });
      assert.equal(merger.hasToolUse, false);
    });
  });
});
