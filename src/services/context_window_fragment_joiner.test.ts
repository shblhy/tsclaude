import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ContextWindowFragmentJoiner } from './context_window_fragment_joiner.js';

describe('ContextWindowFragmentJoiner', () => {
  describe('join', () => {
    it('joins two fragments with separator', () => {
      const j = new ContextWindowFragmentJoiner();
      const result = j.join(['part one', 'part two']);
      assert.ok(result.includes('part one'));
      assert.ok(result.includes('part two'));
    });

    it('returns single fragment unchanged', () => {
      const j = new ContextWindowFragmentJoiner();
      assert.equal(j.join(['single']), 'single');
    });

    it('returns empty string for empty array', () => {
      const j = new ContextWindowFragmentJoiner();
      assert.equal(j.join([]), '');
    });
  });

  describe('split', () => {
    it('splits text into chunks of max size', () => {
      const j = new ContextWindowFragmentJoiner();
      const text = 'a'.repeat(100);
      const chunks = j.split(text, 30);
      assert.ok(chunks.length > 1);
      assert.ok(chunks.every(c => c.length <= 30));
    });

    it('returns single chunk for small text', () => {
      const j = new ContextWindowFragmentJoiner();
      const chunks = j.split('hello', 100);
      assert.equal(chunks.length, 1);
    });

    it('handles empty text', () => {
      const j = new ContextWindowFragmentJoiner();
      const chunks = j.split('', 100);
      assert.equal(chunks.length, 0);
    });
  });

  describe('estimateTokens', () => {
    it('returns positive for non-empty text', () => {
      const j = new ContextWindowFragmentJoiner();
      assert.ok(j.estimateTokens('hello world') > 0);
    });

    it('returns 0 for empty text', () => {
      const j = new ContextWindowFragmentJoiner();
      assert.equal(j.estimateTokens(''), 0);
    });

    it('longer text has more tokens', () => {
      const j = new ContextWindowFragmentJoiner();
      assert.ok(j.estimateTokens('long text here') > j.estimateTokens('hi'));
    });
  });

  describe('fitInWindow', () => {
    it('returns fragments that fit in window', () => {
      const j = new ContextWindowFragmentJoiner();
      const frags = ['short', 'medium text', 'a'.repeat(1000)];
      const result = j.fitInWindow(frags, 50);
      const totalTokens = j.estimateTokens(result.join(' '));
      assert.ok(totalTokens <= 60); // slight buffer
    });

    it('returns empty for zero window', () => {
      const j = new ContextWindowFragmentJoiner();
      const result = j.fitInWindow(['hello'], 0);
      assert.equal(result.length, 0);
    });
  });
});
