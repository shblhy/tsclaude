import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ok, err, Result } from './result_type.ts';

describe('Result type', () => {
  it('ok result isOk is true', () => {
    const r = ok(42);
    assert.equal(r.isOk(), true);
    assert.equal(r.isErr(), false);
  });

  it('err result isErr is true', () => {
    const r = err('oops');
    assert.equal(r.isErr(), true);
    assert.equal(r.isOk(), false);
  });

  it('unwrap returns value for ok', () => {
    const r = ok('hello');
    assert.equal(r.unwrap(), 'hello');
  });

  it('unwrap throws for err', () => {
    const r = err('fail');
    assert.throws(() => r.unwrap(), /fail/);
  });

  it('unwrapOr returns default for err', () => {
    const r: Result<number, string> = err('bad');
    assert.equal(r.unwrapOr(0), 0);
  });

  it('map transforms ok value', () => {
    const r = ok(5).map(n => n * 2);
    assert.equal(r.unwrap(), 10);
  });

  it('map does not transform err', () => {
    const r: Result<number, string> = err('no').map(n => n * 2);
    assert.equal(r.isErr(), true);
  });

  it('flatMap chains ok results', () => {
    const r = ok(3).flatMap(n => ok(n + 1));
    assert.equal(r.unwrap(), 4);
  });

  it('flatMap short-circuits on err', () => {
    const r: Result<number, string> = err('stop').flatMap(n => ok(n + 1));
    assert.equal(r.isErr(), true);
  });
});
