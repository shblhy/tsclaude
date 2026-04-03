import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { levenshtein, lcs, lcss, similarity } from './edit_distance.ts';

describe('levenshtein', () => {
  it('equal strings have distance 0', () => {
    assert.equal(levenshtein('hello', 'hello'), 0);
  });

  it('empty string distance equals other string length', () => {
    assert.equal(levenshtein('', 'abc'), 3);
    assert.equal(levenshtein('abc', ''), 3);
  });

  it('classic kitten/sitting example', () => {
    assert.equal(levenshtein('kitten', 'sitting'), 3);
  });

  it('single char difference', () => {
    assert.equal(levenshtein('cat', 'cut'), 1);
  });
});

describe('lcs', () => {
  it('returns 0 for no common chars', () => {
    assert.equal(lcs('abc', 'xyz'), 0);
  });

  it('ABCBDAB / BDCAB = 4', () => {
    assert.equal(lcs('ABCBDAB', 'BDCAB'), 4);
  });

  it('identical strings equal length', () => {
    assert.equal(lcs('hello', 'hello'), 5);
  });
});

describe('lcss', () => {
  it('finds common substring length', () => {
    assert.equal(lcss('abcxyz', 'xyzabc'), 3); // 'abc' or 'xyz'
  });

  it('returns 0 for no common substring', () => {
    assert.equal(lcss('abc', 'xyz'), 0);
  });
});

describe('similarity', () => {
  it('identical strings return 1', () => {
    assert.equal(similarity('hello', 'hello'), 1);
  });

  it('empty strings return 1', () => {
    assert.equal(similarity('', ''), 1);
  });

  it('completely different returns lower value', () => {
    const s = similarity('abc', 'xyz');
    assert.ok(s < 0.5);
  });
});
