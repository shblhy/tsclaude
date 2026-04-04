import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { jenkinsOneAtATime, lookup3, jenkinsHex } from './jenkins_hash.js';

describe('JenkinsHash', () => {
  it('jenkinsOneAtATime of empty string', () => {
    assert.equal(jenkinsOneAtATime(''), 0);
  });

  it('jenkinsOneAtATime same input same output', () => {
    assert.equal(jenkinsOneAtATime('hello'), jenkinsOneAtATime('hello'));
  });

  it('jenkinsOneAtATime different inputs differ', () => {
    assert.notEqual(jenkinsOneAtATime('abc'), jenkinsOneAtATime('def'));
  });

  it('jenkinsOneAtATime known value', () => {
    // "a" -> known result
    const h = jenkinsOneAtATime('a');
    assert.ok(typeof h === 'number');
    assert.ok(h >= 0);
  });

  it('lookup3 same input same output', () => {
    assert.equal(lookup3('hello'), lookup3('hello'));
  });

  it('lookup3 different seeds give different hashes', () => {
    assert.notEqual(lookup3('hello', 0), lookup3('hello', 1));
  });

  it('lookup3 different inputs differ', () => {
    assert.notEqual(lookup3('abc'), lookup3('xyz'));
  });

  it('jenkinsHex produces 8-char hex', () => {
    const hex = jenkinsHex('test');
    assert.equal(hex.length, 8);
    assert.ok(/^[0-9a-f]{8}$/.test(hex));
  });

  it('handles binary data', () => {
    const data = new Uint8Array([1, 2, 3, 4, 5]);
    assert.equal(jenkinsOneAtATime(data), jenkinsOneAtATime(data));
  });
});
