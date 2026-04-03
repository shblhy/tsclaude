/**
 * Tests for TextTruncator
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TextTruncator } from './text_truncator.js';

describe('TextTruncator', () => {
  describe('truncate', () => {
    it('returns original when within limit', () => {
      const t = new TextTruncator();
      assert.equal(t.truncate('hello', 10), 'hello');
    });
    it('truncates with suffix within limit', () => {
      const t = new TextTruncator();
      const result = t.truncate('hello world', 5);
      assert.ok(result.length <= 5);
    });
    it('appends ellipsis by default', () => {
      const t = new TextTruncator();
      const result = t.truncate('hello world', 8);
      assert.ok(result.endsWith('...'));
    });
    it('total length does not exceed limit', () => {
      const t = new TextTruncator();
      const result = t.truncate('hello world', 8);
      assert.ok(result.length <= 8);
    });
    it('uses custom suffix when space allows', () => {
      const t = new TextTruncator();
      const result = t.truncate('hello world this is long text', 12, ' [more]');
      assert.ok(result.endsWith(' [more]'));
    });
    it('handles empty string', () => {
      const t = new TextTruncator();
      assert.equal(t.truncate('', 10), '');
    });
    it('handles zero limit', () => {
      const t = new TextTruncator();
      assert.equal(t.truncate('hello', 0), '');
    });
  });

  describe('truncateLines', () => {
    it('returns all lines when within limit', () => {
      const t = new TextTruncator();
      const text = 'a\nb\nc';
      assert.equal(t.truncateLines(text, 5), text);
    });
    it('truncates to max lines', () => {
      const t = new TextTruncator();
      const result = t.truncateLines('a\nb\nc\nd\ne', 3);
      assert.equal(result.split('\n').length, 3);
    });
    it('appends omitted count when truncated', () => {
      const t = new TextTruncator();
      const result = t.truncateLines('a\nb\nc\nd\ne', 3);
      assert.ok(result.includes('2'));
    });
  });

  describe('isTruncationNeeded', () => {
    it('false when text fits', () => {
      const t = new TextTruncator();
      assert.equal(t.isTruncationNeeded('hi', 10), false);
    });
    it('true when text exceeds limit', () => {
      const t = new TextTruncator();
      assert.equal(t.isTruncationNeeded('hello world', 5), true);
    });
    it('false when exactly at limit', () => {
      const t = new TextTruncator();
      assert.equal(t.isTruncationNeeded('hello', 5), false);
    });
  });
});
