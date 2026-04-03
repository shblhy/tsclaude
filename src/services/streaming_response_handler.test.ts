/**
 * StreamingResponseHandler 测试
 *
 * 测试流式响应处理器的事件解析和处理
 */

import { StreamingResponseHandler } from './streaming_response_handler';

describe('StreamingResponseHandler', () => {
  it('should create handler', () => {
    const handler = new StreamingResponseHandler();
    expect(handler).toBeDefined();
  });

  it('should parse message_start event', () => {
    const handler = new StreamingResponseHandler();
    const event = handler.parseEvent('event: message_start\ndata: {"type":"message_start"}\n\n');

    expect(event).toEqual({ type: 'message_start', data: { type: 'message_start' } });
  });

  it('should parse content_block_delta event', () => {
    const handler = new StreamingResponseHandler();
    const event = handler.parseEvent('event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hello"}}\n\n');

    expect(event?.type).toBe('content_block_delta');
    expect(event?.data.delta.text).toBe('Hello');
  });

  it('should parse message_stop event', () => {
    const handler = new StreamingResponseHandler();
    const event = handler.parseEvent('event: message_stop\ndata: {"type":"message_stop"}\n\n');

    expect(event).toEqual({ type: 'message_stop', data: { type: 'message_stop' } });
  });

  it('should handle invalid event format', () => {
    const handler = new StreamingResponseHandler();
    const event = handler.parseEvent('invalid data');

    expect(event).toBeNull();
  });

  it('should extract text from delta', () => {
    const handler = new StreamingResponseHandler();
    const text = handler.extractText({ type: 'text_delta', text: 'Hello' });

    expect(text).toBe('Hello');
  });

  it('should return empty string for non-text delta', () => {
    const handler = new StreamingResponseHandler();
    const text = handler.extractText({ type: 'other' });

    expect(text).toBe('');
  });
});
