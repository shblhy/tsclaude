/**
 * TDD: ApiResponseStreamSplitter - API 流式响应分割器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiResponseStreamSplitter } from './api_response_stream_splitter.js';

function makeEventLine(type: string, data: object): string {
  return `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
}

describe('ApiResponseStreamSplitter', () => {
  it('splits single SSE event into parsed object', () => {
    const splitter = new ApiResponseStreamSplitter();
    const raw = makeEventLine('content_block_delta', { index: 0, delta: { type: 'text_delta', text: 'hi' } });
    const events = splitter.push(raw);
    assert.equal(events.length, 1);
    assert.equal(events[0].type, 'content_block_delta');
    assert.deepEqual(events[0].data, { index: 0, delta: { type: 'text_delta', text: 'hi' } });
  });

  it('buffers incomplete event and returns empty array', () => {
    const splitter = new ApiResponseStreamSplitter();
    const partial = 'event: message_start\ndata: {"type":"message_start"';
    const events = splitter.push(partial);
    assert.equal(events.length, 0);
    assert.equal(splitter.bufferedBytes, partial.length);
  });

  it('completes buffered event when rest arrives', () => {
    const splitter = new ApiResponseStreamSplitter();
    splitter.push('event: message_start\ndata: {"type":"message_start"');
    const events = splitter.push(',"id":"1"}\n\n');
    assert.equal(events.length, 1);
    assert.equal(events[0].type, 'message_start');
    assert.equal(splitter.bufferedBytes, 0);
  });

  it('splits multiple events in single chunk', () => {
    const splitter = new ApiResponseStreamSplitter();
    const chunk =
      makeEventLine('ping', {}) +
      makeEventLine('content_block_start', { index: 0 }) +
      makeEventLine('content_block_delta', { index: 0, delta: {} });
    const events = splitter.push(chunk);
    assert.equal(events.length, 3);
    assert.equal(events[0].type, 'ping');
    assert.equal(events[1].type, 'content_block_start');
    assert.equal(events[2].type, 'content_block_delta');
  });

  it('skips malformed data lines without throwing', () => {
    const splitter = new ApiResponseStreamSplitter();
    const bad = 'event: bad_event\ndata: not-valid-json\n\n';
    const events = splitter.push(bad);
    assert.equal(events.length, 0);
    assert.equal(splitter.errorCount, 1);
  });

  it('handles data-only lines (no event line)', () => {
    const splitter = new ApiResponseStreamSplitter();
    const raw = `data: ${JSON.stringify({ type: 'ping' })}\n\n`;
    const events = splitter.push(raw);
    assert.equal(events.length, 1);
    assert.equal(events[0].type, null);
    assert.equal((events[0].data as { type: string }).type, 'ping');
  });

  it('totalEvents counts all successfully parsed events', () => {
    const splitter = new ApiResponseStreamSplitter();
    splitter.push(makeEventLine('e1', { a: 1 }));
    splitter.push(makeEventLine('e2', { b: 2 }));
    assert.equal(splitter.totalEvents, 2);
  });

  it('flush returns remaining buffer content and resets', () => {
    const splitter = new ApiResponseStreamSplitter();
    splitter.push('event: partial\ndata: {');
    const remaining = splitter.flush();
    assert.ok(remaining.includes('{'));
    assert.equal(splitter.bufferedBytes, 0);
  });
});
