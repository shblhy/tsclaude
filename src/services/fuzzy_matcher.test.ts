import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FuzzyMatcher } from './fuzzy_matcher.ts';

describe('FuzzyMatcher', () => {
  it('matches exact string', () => {
    const matcher = new FuzzyMatcher('hello');
    assert.equal(matcher.matches('hello'), true);
  });

  it('matches subsequence characters', () => {
    const matcher = new FuzzyMatcher('hlo');
    assert.equal(matcher.matches('hello'), true);
  });

  it('returns false when characters missing', () => {
    const matcher = new FuzzyMatcher('xyz');
    assert.equal(matcher.matches('hello'), false);
  });

  it('is case insensitive by default', () => {
    const matcher = new FuzzyMatcher('HLO');
    assert.equal(matcher.matches('hello'), true);
  });

  it('ranks candidates by relevance', () => {
    const matcher = new FuzzyMatcher('app');
    const results = matcher.rank(['application', 'apple', 'snap', 'cap']);
    assert.equal(results[0], 'apple');
    assert.ok(results.includes('application'));
  });

  it('returns empty array when no candidates match', () => {
    const matcher = new FuzzyMatcher('xyz');
    assert.deepEqual(matcher.rank(['hello', 'world']), []);
  });
});
