import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ThinkingBlockSummarizer } from './thinking_block_summarizer.js';

describe('ThinkingBlockSummarizer', () => {
  describe('summarize', () => {
    it('returns shorter text for long thinking', () => {
      const s = new ThinkingBlockSummarizer();
      const thinking = 'Let me think about this carefully. ' .repeat(20);
      const summary = s.summarize(thinking, 50);
      assert.ok(summary.length <= 60);
    });

    it('returns original for short thinking', () => {
      const s = new ThinkingBlockSummarizer();
      const summary = s.summarize('short', 100);
      assert.equal(summary, 'short');
    });

    it('adds ellipsis when truncated', () => {
      const s = new ThinkingBlockSummarizer();
      const thinking = 'a'.repeat(200);
      const summary = s.summarize(thinking, 50);
      assert.ok(summary.endsWith('...'));
    });
  });

  describe('extractKeyInsights', () => {
    it('extracts sentences with conclusion words', () => {
      const s = new ThinkingBlockSummarizer();
      const thinking = 'Random thought. Therefore I conclude X. Another thing.';
      const insights = s.extractKeyInsights(thinking);
      assert.ok(insights.some(i => i.includes('Therefore')));
    });

    it('returns empty for no thinking', () => {
      const s = new ThinkingBlockSummarizer();
      assert.equal(s.extractKeyInsights('').length, 0);
    });
  });

  describe('getTokenCount', () => {
    it('returns positive for non-empty text', () => {
      const s = new ThinkingBlockSummarizer();
      assert.ok(s.getTokenCount('hello world') > 0);
    });

    it('returns 0 for empty text', () => {
      const s = new ThinkingBlockSummarizer();
      assert.equal(s.getTokenCount(''), 0);
    });
  });

  describe('isSignificant', () => {
    it('returns true for long thinking block', () => {
      const s = new ThinkingBlockSummarizer();
      assert.ok(s.isSignificant('a'.repeat(500)));
    });

    it('returns false for short thinking', () => {
      const s = new ThinkingBlockSummarizer();
      assert.ok(!s.isSignificant('brief'));
    });
  });

  describe('formatForDisplay', () => {
    it('includes thinking label', () => {
      const s = new ThinkingBlockSummarizer();
      const display = s.formatForDisplay('some thinking');
      assert.ok(display.includes('thinking') || display.includes('Thinking'));
    });

    it('includes the content', () => {
      const s = new ThinkingBlockSummarizer();
      const display = s.formatForDisplay('some thinking');
      assert.ok(display.includes('some thinking'));
    });
  });
});
