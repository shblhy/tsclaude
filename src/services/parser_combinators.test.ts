import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { char, digit, letter, string, sequence, choice, many, optional, map, satisfy } from './parser_combinators.ts';

describe('char', () => {
  it('parses matching char', () => {
    const r = char('a')('abc');
    assert.equal(r.success, true);
    assert.equal(r.value, 'a');
    assert.equal(r.remaining, 'bc');
  });

  it('fails on mismatch', () => {
    assert.equal(char('x')('abc').success, false);
  });
});

describe('digit', () => {
  it('parses a digit', () => assert.equal(digit('5abc').value, '5'));
  it('fails on letter', () => assert.equal(digit('abc').success, false));
});

describe('string', () => {
  it('parses exact string', () => {
    const r = string('hello')('hello world');
    assert.equal(r.success, true);
    assert.equal(r.remaining, ' world');
  });
});

describe('sequence', () => {
  it('parses two in sequence', () => {
    const r = sequence(char('a'), char('b'))('abc');
    assert.equal(r.success, true);
    assert.deepEqual(r.value, ['a', 'b']);
    assert.equal(r.remaining, 'c');
  });

  it('fails if second fails', () => {
    assert.equal(sequence(char('a'), char('x'))('abc').success, false);
  });
});

describe('choice', () => {
  it('returns first successful parser', () => {
    const r = choice(char('x'), char('a'))('abc');
    assert.equal(r.success, true);
    assert.equal(r.value, 'a');
  });
});

describe('many', () => {
  it('parses zero or more', () => {
    const r = many(digit)('123abc');
    assert.deepEqual(r.value, ['1', '2', '3']);
    assert.equal(r.remaining, 'abc');
  });

  it('returns empty array on no match', () => {
    const r = many(digit)('abc');
    assert.deepEqual(r.value, []);
  });
});

describe('optional', () => {
  it('returns null when no match', () => {
    const r = optional(char('x'))('abc');
    assert.equal(r.success, true);
    assert.equal(r.value, null);
  });
});

describe('map', () => {
  it('transforms parsed value', () => {
    const parser = map(many(digit), ds => parseInt(ds.join(''), 10));
    assert.equal(parser('123rest').value, 123);
  });
});
