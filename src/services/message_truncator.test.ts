/**
 * TDD: MessageTruncator 消息截断器测试
 */
import { describe, it, expect } from 'vitest';
import { MessageTruncator } from './message_truncator.js';

describe('MessageTruncator.truncate', () => {
  it('returns original text if below maxChars', () => {
    const result = MessageTruncator.truncate('hello', { maxChars: 100 });
    expect(result.text).toBe('hello');
    expect(result.truncated).toBe(false);
    expect(result.originalLength).toBe(5);
  });

  it('returns original text if no options provided', () => {
    const result = MessageTruncator.truncate('hello');
    expect(result.text).toBe('hello');
    expect(result.truncated).toBe(false);
  });

  it('handles empty string', () => {
    const result = MessageTruncator.truncate('', { maxChars: 10 });
    expect(result.text).toBe('');
    expect(result.truncated).toBe(false);
    expect(result.originalLength).toBe(0);
  });

  it('truncates text exceeding maxChars', () => {
    const text = 'a'.repeat(100);
    const result = MessageTruncator.truncate(text, { maxChars: 50 });
    expect(result.truncated).toBe(true);
    expect(result.text.length).toBeLessThanOrEqual(50 + 100); // allow marker length
    expect(result.originalLength).toBe(100);
  });

  it('keeps head and tail content', () => {
    const text = 'HEAD' + 'x'.repeat(200) + 'TAIL';
    const result = MessageTruncator.truncate(text, { maxChars: 50 });
    expect(result.truncated).toBe(true);
    expect(result.text).toContain('HEAD');
    expect(result.text).toContain('TAIL');
  });

  it('uses custom truncation marker', () => {
    const text = 'a'.repeat(100);
    const result = MessageTruncator.truncate(text, {
      maxChars: 50,
      truncationMarker: '...',
    });
    expect(result.text).toContain('...');
  });

  it('truncates by maxTokens', () => {
    const text = 'a'.repeat(1000);
    const result = MessageTruncator.truncate(text, { maxTokens: 10 });
    expect(result.truncated).toBe(true);
    // maxTokens=10 → maxChars≈35
    expect(result.text.length).toBeLessThan(text.length);
  });

  it('reports correct originalLength', () => {
    const text = 'hello world';
    const result = MessageTruncator.truncate(text, { maxChars: 5 });
    expect(result.originalLength).toBe(11);
  });
});

describe('MessageTruncator.truncateMessages', () => {
  it('processes array of texts', () => {
    const texts = ['short', 'a'.repeat(100)];
    const results = MessageTruncator.truncateMessages(texts, { maxChars: 20 });
    expect(results.length).toBe(2);
    expect(results[0].truncated).toBe(false);
    expect(results[1].truncated).toBe(true);
  });

  it('returns empty array for empty input', () => {
    const results = MessageTruncator.truncateMessages([], { maxChars: 100 });
    expect(results).toEqual([]);
  });
});

describe('MessageTruncator.estimateTokens', () => {
  it('estimates tokens from text length', () => {
    const tokens = MessageTruncator.estimateTokens('hello world');
    expect(tokens).toBeGreaterThan(0);
    // 11 chars / 3.5 ≈ 4
    expect(tokens).toBe(4);
  });

  it('returns 0 for empty string', () => {
    expect(MessageTruncator.estimateTokens('')).toBe(0);
  });

  it('scales with text length', () => {
    const short = MessageTruncator.estimateTokens('hi');
    const long = MessageTruncator.estimateTokens('hello world, how are you doing today?');
    expect(long).toBeGreaterThan(short);
  });
});
