import { describe, it, expect } from 'bun:test';
import { StreamBuffer } from './stream_buffer.js';

describe('StreamBuffer', () => {
  it('should buffer chunks until threshold', () => {
    const buffer = new StreamBuffer(10);
    expect(buffer.add('hello')).toBeNull();
    expect(buffer.add(' world')).toBe('hello world');
  });

  it('should flush remaining content', () => {
    const buffer = new StreamBuffer(100);
    buffer.add('test');
    expect(buffer.flush()).toBe('test');
    expect(buffer.flush()).toBe('');
  });

  it('should handle empty buffer', () => {
    const buffer = new StreamBuffer(10);
    expect(buffer.flush()).toBe('');
  });

  it('should reset buffer state', () => {
    const buffer = new StreamBuffer(5);
    buffer.add('data');
    buffer.reset();
    expect(buffer.flush()).toBe('');
  });
});
