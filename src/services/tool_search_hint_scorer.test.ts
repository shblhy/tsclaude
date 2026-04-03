import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolSearchHintScorer } from './tool_search_hint_scorer.js';

describe('ToolSearchHintScorer', () => {
  describe('score', () => {
    it('returns 1 for exact match', () => {
      const s = new ToolSearchHintScorer();
      assert.equal(s.score('read file', 'read file'), 1);
    });

    it('returns 0 for empty query', () => {
      const s = new ToolSearchHintScorer();
      assert.equal(s.score('', 'read file'), 0);
    });

    it('returns 0 for empty hint', () => {
      const s = new ToolSearchHintScorer();
      assert.equal(s.score('read', ''), 0);
    });

    it('partial match scores > 0 and < 1', () => {
      const s = new ToolSearchHintScorer();
      const score = s.score('read', 'read file contents');
      assert.ok(score > 0 && score < 1);
    });

    it('no match scores 0', () => {
      const s = new ToolSearchHintScorer();
      const score = s.score('xyz123', 'read file contents');
      assert.equal(score, 0);
    });

    it('higher overlap = higher score', () => {
      const s = new ToolSearchHintScorer();
      const s1 = s.score('read file', 'read file contents');
      const s2 = s.score('read', 'read file contents');
      assert.ok(s1 >= s2);
    });
  });

  describe('rank', () => {
    it('returns hints sorted by score descending', () => {
      const s = new ToolSearchHintScorer();
      const hints = ['write file', 'read file', 'delete file', 'read contents'];
      const ranked = s.rank('read file', hints);
      assert.equal(ranked[0], 'read file');
    });

    it('returns empty array for empty hints', () => {
      const s = new ToolSearchHintScorer();
      assert.deepEqual(s.rank('query', []), []);
    });

    it('filters out zero-score hints', () => {
      const s = new ToolSearchHintScorer();
      const ranked = s.rank('read', ['xyz123', 'abc456']);
      assert.equal(ranked.length, 0);
    });
  });

  describe('findBestMatch', () => {
    it('returns best matching hint', () => {
      const s = new ToolSearchHintScorer();
      const best = s.findBestMatch('read file', ['write file', 'read file', 'delete']);
      assert.equal(best, 'read file');
    });

    it('returns null when no match', () => {
      const s = new ToolSearchHintScorer();
      assert.equal(s.findBestMatch('xyz', ['abc', 'def']), null);
    });
  });

  describe('tokenize', () => {
    it('splits on whitespace', () => {
      const s = new ToolSearchHintScorer();
      assert.deepEqual(s.tokenize('read file contents'), ['read', 'file', 'contents']);
    });

    it('lowercases tokens', () => {
      const s = new ToolSearchHintScorer();
      assert.deepEqual(s.tokenize('Read FILE'), ['read', 'file']);
    });

    it('filters empty tokens', () => {
      const s = new ToolSearchHintScorer();
      assert.ok(s.tokenize('  read  file  ').length === 2);
    });
  });
});
