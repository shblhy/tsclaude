import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as path from 'node:path';
import { ReadFileState } from './read_file_state.js';

describe('ReadFileState', () => {
  describe('markRead / hasBeenRead', () => {
    it('hasBeenRead false before marking', () => {
      const state = new ReadFileState();
      assert.equal(state.hasBeenRead('/tmp/foo.ts'), false);
    });

    it('hasBeenRead true after marking', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content');
      assert.equal(state.hasBeenRead('/tmp/foo.ts'), true);
    });

    it('normalizes path with path.resolve', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content');
      const resolved = path.resolve('/tmp/foo.ts');
      assert.equal(state.hasBeenRead(resolved), true);
    });
  });

  describe('getRecord', () => {
    it('returns undefined for unread file', () => {
      const state = new ReadFileState();
      assert.equal(state.getRecord('/tmp/foo.ts'), undefined);
    });

    it('returns record with content', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'my content');
      const record = state.getRecord('/tmp/foo.ts');
      assert.ok(record !== undefined);
      assert.equal(record!.content, 'my content');
    });

    it('record has timestamp', () => {
      const state = new ReadFileState();
      const before = Date.now();
      state.markRead('/tmp/foo.ts', 'content');
      const after = Date.now();
      const record = state.getRecord('/tmp/foo.ts');
      assert.ok(record!.timestamp >= before);
      assert.ok(record!.timestamp <= after);
    });

    it('record has offset when provided', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content', { offset: 10 });
      const record = state.getRecord('/tmp/foo.ts');
      assert.equal(record!.offset, 10);
    });

    it('record has limit when provided', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content', { limit: 100 });
      const record = state.getRecord('/tmp/foo.ts');
      assert.equal(record!.limit, 100);
    });

    it('isPartialView true when offset provided', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content', { offset: 5 });
      const record = state.getRecord('/tmp/foo.ts');
      assert.equal(record!.isPartialView, true);
    });

    it('isPartialView undefined when no offset/limit', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content');
      const record = state.getRecord('/tmp/foo.ts');
      assert.equal(record!.isPartialView, undefined);
    });
  });

  describe('checkBeforeEdit', () => {
    it('not_read for unread file', () => {
      const state = new ReadFileState();
      const result = state.checkBeforeEdit('/tmp/unread.ts');
      assert.equal(result.allowed, false);
      assert.equal(result.reason, 'not_read');
      assert.ok(result.message && result.message.length > 0);
    });

    it('partial_view for partial read', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/foo.ts', 'content', { offset: 0, limit: 50 });
      const result = state.checkBeforeEdit('/tmp/foo.ts');
      assert.equal(result.allowed, false);
      assert.equal(result.reason, 'partial_view');
    });

    it('allowed true for fully read non-existent file', () => {
      // A file that doesn't exist on disk — no external modification check
      const state = new ReadFileState();
      state.markRead('/tmp/nonexistent_xyz_tsclaude.ts', 'content');
      const result = state.checkBeforeEdit('/tmp/nonexistent_xyz_tsclaude.ts');
      assert.equal(result.allowed, true);
    });
  });

  describe('getReadFiles', () => {
    it('returns empty array initially', () => {
      const state = new ReadFileState();
      assert.deepEqual(state.getReadFiles(), []);
    });

    it('returns list of read files', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/a.ts', 'a');
      state.markRead('/tmp/b.ts', 'b');
      const files = state.getReadFiles();
      assert.equal(files.length, 2);
    });
  });

  describe('clear', () => {
    it('clears all records', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/a.ts', 'a');
      state.markRead('/tmp/b.ts', 'b');
      state.clear();
      assert.deepEqual(state.getReadFiles(), []);
    });

    it('hasBeenRead false after clear', () => {
      const state = new ReadFileState();
      state.markRead('/tmp/a.ts', 'a');
      state.clear();
      assert.equal(state.hasBeenRead('/tmp/a.ts'), false);
    });
  });
});
