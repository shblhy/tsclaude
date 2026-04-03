import { describe, it, expect } from 'vitest';
import { SSEParser, SSEEvent } from './sse_parser.js';

describe('SSEParser', () => {
  it('should parse a simple SSE event', () => {
    const parser = new SSEParser();
    const events = parser.parse('data: {"type":"text","text":"hello"}\n\n');
    expect(events).toHaveLength(1);
    expect(events[0].data).toBe('{"type":"text","text":"hello"}');
  });

  it('should parse multiple events', () => {
    const parser = new SSEParser();
    const input = 'data: first\n\ndata: second\n\n';
    const events = parser.parse(input);
    expect(events).toHaveLength(2);
    expect(events[0].data).toBe('first');
    expect(events[1].data).toBe('second');
  });

  it('should parse event type field', () => {
    const parser = new SSEParser();
    const events = parser.parse('event: ping\ndata: {}\n\n');
    expect(events[0].event).toBe('ping');
    expect(events[0].data).toBe('{}');
  });

  it('should parse event id field', () => {
    const parser = new SSEParser();
    const events = parser.parse('id: 42\ndata: hello\n\n');
    expect(events[0].id).toBe('42');
  });

  it('should ignore comment lines', () => {
    const parser = new SSEParser();
    const events = parser.parse(': this is a comment\ndata: hello\n\n');
    expect(events).toHaveLength(1);
    expect(events[0].data).toBe('hello');
  });

  it('should handle incomplete event (no double newline) as buffered', () => {
    const parser = new SSEParser();
    const events = parser.parse('data: incomplete');
    expect(events).toHaveLength(0);
    expect(parser.getBuffer()).toContain('incomplete');
  });

  it('should flush buffer and produce event when completed', () => {
    const parser = new SSEParser();
    parser.parse('data: part1');
    const events = parser.parse('\n\n');
    expect(events).toHaveLength(1);
    expect(events[0].data).toBe('part1');
  });

  it('should handle multiline data by concatenating with newline', () => {
    const parser = new SSEParser();
    const events = parser.parse('data: line1\ndata: line2\n\n');
    expect(events[0].data).toBe('line1\nline2');
  });

  it('should parse JSON data field', () => {
    const parser = new SSEParser();
    const events = parser.parse('data: {"key":"value"}\n\n');
    const json = JSON.parse(events[0].data);
    expect(json.key).toBe('value');
  });

  it('should handle [DONE] sentinel', () => {
    const parser = new SSEParser();
    const events = parser.parse('data: [DONE]\n\n');
    expect(events[0].data).toBe('[DONE]');
    expect(parser.isDone(events[0])).toBe(true);
  });
});
