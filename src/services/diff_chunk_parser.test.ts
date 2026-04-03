/**
 * Tests for DiffChunkParser
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DiffChunkParser } from './diff_chunk_parser.js';

describe('DiffChunkParser', () => {
  describe('parse', () => {
    it('returns empty array for empty input', () => {
      const parser = new DiffChunkParser();
      assert.deepEqual(parser.parse(''), []);
    });

    it('parses a single hunk header', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,3 +1,4 @@\n context\n-removed\n+added\n+new line\n context\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks.length, 1);
      assert.equal(chunks[0].oldStart, 1);
      assert.equal(chunks[0].oldLines, 3);
      assert.equal(chunks[0].newStart, 1);
      assert.equal(chunks[0].newLines, 4);
    });

    it('parses multiple hunks', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,2 +1,2 @@\n context\n-old\n+new\n@@ -10,2 +10,2 @@\n ctx2\n-old2\n+new2\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks.length, 2);
      assert.equal(chunks[0].oldStart, 1);
      assert.equal(chunks[1].oldStart, 10);
    });

    it('captures lines within a chunk', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,3 +1,3 @@\n ctx\n-removed\n+added\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks[0].lines.length, 3);
    });

    it('classifies context lines', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,1 +1,1 @@\n context line\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks[0].lines[0].type, 'context');
      assert.equal(chunks[0].lines[0].content, ' context line');
    });

    it('classifies added lines', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,0 +1,1 @@\n+new line\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks[0].lines[0].type, 'add');
      assert.equal(chunks[0].lines[0].content, '+new line');
    });

    it('classifies removed lines', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,1 +1,0 @@\n-old line\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks[0].lines[0].type, 'remove');
      assert.equal(chunks[0].lines[0].content, '-old line');
    });

    it('ignores lines before first hunk header', () => {
      const parser = new DiffChunkParser();
      const diff = '--- a/file.ts\n+++ b/file.ts\n@@ -1,1 +1,1 @@\n-old\n+new\n';
      const chunks = parser.parse(diff);
      assert.equal(chunks.length, 1);
    });
  });

  describe('countChanges', () => {
    it('returns zeros for empty chunks', () => {
      const parser = new DiffChunkParser();
      const result = parser.countChanges([]);
      assert.deepEqual(result, { added: 0, removed: 0, context: 0 });
    });

    it('counts added lines', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,0 +1,2 @@\n+line1\n+line2\n';
      const chunks = parser.parse(diff);
      const result = parser.countChanges(chunks);
      assert.equal(result.added, 2);
      assert.equal(result.removed, 0);
    });

    it('counts removed lines', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,2 +1,0 @@\n-line1\n-line2\n';
      const chunks = parser.parse(diff);
      const result = parser.countChanges(chunks);
      assert.equal(result.removed, 2);
      assert.equal(result.added, 0);
    });

    it('counts context lines', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,2 +1,2 @@\n ctx\n-old\n+new\n';
      const chunks = parser.parse(diff);
      const result = parser.countChanges(chunks);
      assert.equal(result.context, 1);
    });

    it('counts across multiple hunks', () => {
      const parser = new DiffChunkParser();
      const diff = '@@ -1,1 +1,1 @@\n-old1\n+new1\n@@ -10,1 +10,1 @@\n-old2\n+new2\n';
      const chunks = parser.parse(diff);
      const result = parser.countChanges(chunks);
      assert.equal(result.added, 2);
      assert.equal(result.removed, 2);
    });
  });
});
