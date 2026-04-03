/**
 * TDD: MultimodalContentAssembler
 *
 * 对应 Claude Code 的多模态内容组装（文本+图片混合消息）
 * 构建包含 text/image/tool_result 混合的 content 数组
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MultimodalContentAssembler,
  ContentBlock,
} from './multimodal_content_assembler.js';

describe('MultimodalContentAssembler', () => {
  it('creates empty assembler with no blocks', () => {
    const a = new MultimodalContentAssembler();
    assert.equal(a.blockCount, 0);
  });

  it('addText creates text block', () => {
    const a = new MultimodalContentAssembler();
    a.addText('hello world');
    assert.equal(a.blockCount, 1);
    const blocks = a.build();
    assert.equal(blocks[0].type, 'text');
    assert.equal((blocks[0] as { type: string; text: string }).text, 'hello world');
  });

  it('addImage creates image block with base64', () => {
    const a = new MultimodalContentAssembler();
    a.addImage('iVBORw0KGgo=', 'image/png');
    const blocks = a.build();
    assert.equal(blocks[0].type, 'image');
    const img = blocks[0] as { type: string; source: { type: string; media_type: string; data: string } };
    assert.equal(img.source.type, 'base64');
    assert.equal(img.source.media_type, 'image/png');
    assert.equal(img.source.data, 'iVBORw0KGgo=');
  });

  it('addImage creates image block with url source', () => {
    const a = new MultimodalContentAssembler();
    a.addImageUrl('https://example.com/img.png');
    const blocks = a.build();
    const img = blocks[0] as { type: string; source: { type: string; url: string } };
    assert.equal(img.source.type, 'url');
    assert.equal(img.source.url, 'https://example.com/img.png');
  });

  it('supports mixed text and image blocks', () => {
    const a = new MultimodalContentAssembler();
    a.addText('Look at this:');
    a.addImage('abc123', 'image/jpeg');
    a.addText('What do you see?');
    const blocks = a.build();
    assert.equal(blocks.length, 3);
    assert.equal(blocks[0].type, 'text');
    assert.equal(blocks[1].type, 'image');
    assert.equal(blocks[2].type, 'text');
  });

  it('addToolResult creates tool_result block', () => {
    const a = new MultimodalContentAssembler();
    a.addToolResult('tool_123', 'output text');
    const blocks = a.build();
    const tr = blocks[0] as { type: string; tool_use_id: string; content: string };
    assert.equal(tr.type, 'tool_result');
    assert.equal(tr.tool_use_id, 'tool_123');
    assert.equal(tr.content, 'output text');
  });

  it('hasImages returns true when image blocks present', () => {
    const a = new MultimodalContentAssembler();
    a.addImage('data', 'image/png');
    assert.equal(a.hasImages, true);
  });

  it('hasImages returns false when no image blocks', () => {
    const a = new MultimodalContentAssembler();
    a.addText('text only');
    assert.equal(a.hasImages, false);
  });

  it('textContent concatenates all text blocks', () => {
    const a = new MultimodalContentAssembler();
    a.addText('Hello');
    a.addImage('data', 'image/png');
    a.addText(' World');
    assert.equal(a.textContent, 'Hello World');
  });

  it('toStringContent returns string when text-only', () => {
    const a = new MultimodalContentAssembler();
    a.addText('simple text');
    const result = a.toStringOrArray();
    assert.equal(typeof result, 'string');
    assert.equal(result, 'simple text');
  });

  it('toStringContent returns array when multimodal', () => {
    const a = new MultimodalContentAssembler();
    a.addText('text');
    a.addImage('data', 'image/png');
    const result = a.toStringOrArray();
    assert.ok(Array.isArray(result));
  });

  it('clear resets all blocks', () => {
    const a = new MultimodalContentAssembler();
    a.addText('hello');
    a.addImage('data', 'image/png');
    a.clear();
    assert.equal(a.blockCount, 0);
    assert.equal(a.hasImages, false);
  });

  it('imageCount returns number of image blocks', () => {
    const a = new MultimodalContentAssembler();
    a.addText('t');
    a.addImage('d1', 'image/png');
    a.addImage('d2', 'image/jpeg');
    assert.equal(a.imageCount, 2);
  });
});
