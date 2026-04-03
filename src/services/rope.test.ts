import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Rope } from './rope.ts';

describe('Rope', () => {
  it('creates empty rope', () => {
    const r = new Rope();
    assert.equal(r.length, 0);
    assert.equal(r.toString(), '');
  });

  it('creates rope from string', () => {
    const r = new Rope('hello');
    assert.equal(r.toString(), 'hello');
    assert.equal(r.length, 5);
  });

  it('inserts text at position', () => {
    const r = new Rope('helo');
    r.insert(3, 'l');
    assert.equal(r.toString(), 'hello');
  });

  it('inserts at beginning', () => {
    const r = new Rope('world');
    r.insert(0, 'hello ');
    assert.equal(r.toString(), 'hello world');
  });

  it('deletes range', () => {
    const r = new Rope('hello world');
    r.delete(5, 11);
    assert.equal(r.toString(), 'hello');
  });

  it('substring extracts portion', () => {
    const r = new Rope('hello world');
    assert.equal(r.substring(6), 'world');
    assert.equal(r.substring(0, 5), 'hello');
  });

  it('concat joins ropes', () => {
    const a = new Rope('hello');
    const b = new Rope(' world');
    const c = a.concat(b);
    assert.equal(c.toString(), 'hello world');
  });

  it('split divides at index', () => {
    const r = new Rope('hello world');
    const [left, right] = r.split(5);
    assert.equal(left.toString(), 'hello');
    assert.equal(right.toString(), ' world');
  });

  it('charAt returns correct character', () => {
    const r = new Rope('abc');
    assert.equal(r.charAt(1), 'b');
    assert.equal(r.charAt(10), '');
  });
});
