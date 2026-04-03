/**
 * Tests for StreamingResponseBuffer
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StreamingResponseBuffer } from './streaming_response_buffer.js';

describe('StreamingResponseBuffer', () => {
  describe('append', () => {
    it('starts with empty content', () => {
      const buf = new StreamingResponseBuffer();
      assert.equal(buf.getContent(), '');
    });

    it('appends a single chunk', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('hello');
      assert.equal(buf.getContent(), 'hello');
    });

    it('appends multiple chunks in order', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('hello');
      buf.append(' ');
      buf.append('world');
      assert.equal(buf.getContent(), 'hello world');
    });

    it('appends empty string without effect', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('hello');
      buf.append('');
      assert.equal(buf.getContent(), 'hello');
    });
  });

  describe('getChunks', () => {
    it('returns empty array initially', () => {
      const buf = new StreamingResponseBuffer();
      assert.deepEqual(buf.getChunks(), []);
    });

    it('returns all appended chunks', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('first');
      buf.append('second');
      assert.deepEqual(buf.getChunks(), ['first', 'second']);
    });

    it('excludes empty chunks', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('first');
      buf.append('');
      buf.append('second');
      assert.deepEqual(buf.getChunks(), ['first', 'second']);
    });
  });

  describe('getChunkCount', () => {
    it('returns 0 initially', () => {
      const buf = new StreamingResponseBuffer();
      assert.equal(buf.getChunkCount(), 0);
    });

    it('counts non-empty appended chunks', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('a');
      buf.append('b');
      buf.append('');
      assert.equal(buf.getChunkCount(), 2);
    });
  });

  describe('clear', () => {
    it('resets content to empty string', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('hello world');
      buf.clear();
      assert.equal(buf.getContent(), '');
    });

    it('resets chunk list', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('hello');
      buf.clear();
      assert.deepEqual(buf.getChunks(), []);
    });

    it('allows appending after clear', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('old');
      buf.clear();
      buf.append('new');
      assert.equal(buf.getContent(), 'new');
    });
  });

  describe('isComplete', () => {
    it('returns false initially', () => {
      const buf = new StreamingResponseBuffer();
      assert.equal(buf.isComplete(), false);
    });

    it('returns false after appending', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('partial');
      assert.equal(buf.isComplete(), false);
    });

    it('returns true after markComplete', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('full');
      buf.markComplete();
      assert.equal(buf.isComplete(), true);
    });

    it('resets to false after clear', () => {
      const buf = new StreamingResponseBuffer();
      buf.markComplete();
      buf.clear();
      assert.equal(buf.isComplete(), false);
    });
  });

  describe('getByteLength', () => {
    it('returns 0 for empty buffer', () => {
      const buf = new StreamingResponseBuffer();
      assert.equal(buf.getByteLength(), 0);
    });

    it('returns total byte count of content', () => {
      const buf = new StreamingResponseBuffer();
      buf.append('hello'); // 5 bytes
      buf.append(' world'); // 6 bytes
      assert.equal(buf.getByteLength(), 11);
    });
  });
});
