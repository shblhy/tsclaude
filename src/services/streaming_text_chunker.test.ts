/**
 * TDD 测试：StreamingTextChunker
 *
 * 对应 Claude Code 流式响应处理：将 SSE delta 文本片段
 * 按句子/段落/字符边界分块，用于平滑的终端渲染
 */
import { describe, it, expect } from 'vitest';
import {
  StreamingTextChunker,
  ChunkBoundary,
} from './streaming_text_chunker.js';

describe('StreamingTextChunker', () => {
  // ── push / flush ─────────────────────────────────────────────────────────

  it('push accumulates text in buffer', () => {
    const chunker = new StreamingTextChunker();
    chunker.push('Hello');
    expect(chunker.bufferLength).toBe(5);
  });

  it('flush returns accumulated buffer and clears it', () => {
    const chunker = new StreamingTextChunker();
    chunker.push('Hello ');
    chunker.push('World');
    const out = chunker.flush();
    expect(out).toBe('Hello World');
    expect(chunker.bufferLength).toBe(0);
  });

  // ── sentence boundary chunking ────────────────────────────────────────────

  it('drainChunks splits on sentence boundary (period space)', () => {
    const chunker = new StreamingTextChunker({ boundary: ChunkBoundary.SENTENCE });
    chunker.push('Hello world. ');
    chunker.push('How are you?');
    const chunks = chunker.drainChunks();
    // First chunk ends at sentence boundary
    expect(chunks.length).toBeGreaterThanOrEqual(1);
    expect(chunks[0]).toContain('Hello world.');
  });

  it('drainChunks keeps incomplete sentence in buffer', () => {
    const chunker = new StreamingTextChunker({ boundary: ChunkBoundary.SENTENCE });
    chunker.push('Hello world. This is incomplete');
    const chunks = chunker.drainChunks();
    expect(chunks[0]).toContain('Hello world.');
    // Incomplete part stays buffered
    expect(chunker.bufferLength).toBeGreaterThan(0);
  });

  // ── line boundary chunking ────────────────────────────────────────────────

  it('drainChunks splits on newline boundary', () => {
    const chunker = new StreamingTextChunker({ boundary: ChunkBoundary.LINE });
    chunker.push('Line one\nLine two\nIncomplete');
    const chunks = chunker.drainChunks();
    expect(chunks).toHaveLength(2);
    expect(chunks[0]).toBe('Line one');
    expect(chunks[1]).toBe('Line two');
    // 'Incomplete' stays buffered
    expect(chunker.flush()).toBe('Incomplete');
  });

  // ── character limit boundary ──────────────────────────────────────────────

  it('drainChunks splits at maxChunkSize character boundary', () => {
    const chunker = new StreamingTextChunker({
      boundary: ChunkBoundary.CHARACTER,
      maxChunkSize: 5,
    });
    chunker.push('ABCDEFGHIJ');
    const chunks = chunker.drainChunks();
    expect(chunks[0]).toBe('ABCDE');
    expect(chunks[1]).toBe('FGHIJ');
  });

  it('partial chunk below maxChunkSize stays in buffer', () => {
    const chunker = new StreamingTextChunker({
      boundary: ChunkBoundary.CHARACTER,
      maxChunkSize: 5,
    });
    chunker.push('ABC');
    const chunks = chunker.drainChunks();
    expect(chunks).toHaveLength(0);
    expect(chunker.bufferLength).toBe(3);
  });

  // ── totalPushed counter ───────────────────────────────────────────────────

  it('totalPushed tracks cumulative pushed chars', () => {
    const chunker = new StreamingTextChunker();
    chunker.push('Hello');
    chunker.push(' World');
    expect(chunker.totalPushed).toBe(11);
  });

  it('totalPushed persists after flush', () => {
    const chunker = new StreamingTextChunker();
    chunker.push('ABC');
    chunker.flush();
    chunker.push('DEF');
    expect(chunker.totalPushed).toBe(6);
  });

  // ── reset ────────────────────────────────────────────────────────────────

  it('reset clears buffer and totalPushed', () => {
    const chunker = new StreamingTextChunker();
    chunker.push('data');
    chunker.reset();
    expect(chunker.bufferLength).toBe(0);
    expect(chunker.totalPushed).toBe(0);
  });

  // ── isEmpty ──────────────────────────────────────────────────────────────

  it('isEmpty returns true on fresh instance', () => {
    const chunker = new StreamingTextChunker();
    expect(chunker.isEmpty).toBe(true);
  });

  it('isEmpty returns false after push', () => {
    const chunker = new StreamingTextChunker();
    chunker.push('x');
    expect(chunker.isEmpty).toBe(false);
  });
});
