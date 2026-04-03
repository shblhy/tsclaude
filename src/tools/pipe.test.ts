import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Pipe } from './pipe.js';

describe('Pipe', () => {
  it('should pipe value through functions', () => {
    const result = Pipe.create(5)
      .pipe(x => x * 2)
      .pipe(x => x + 3)
      .value();
    assert.strictEqual(result, 13);
  });

  it('should pipe with multiple functions', () => {
    const result = Pipe.through(
      5,
      x => x * 2,
      x => x + 3,
      x => x / 2
    );
    assert.strictEqual(result, 6.5);
  });

  it('should pipe async functions', async () => {
    const result = await Pipe.createAsync(5)
      .pipe(async x => x * 2)
      .pipe(async x => x + 3)
      .value();
    assert.strictEqual(result, 13);
  });

  it('should tap without changing value', () => {
    let sideEffect = 0;
    const result = Pipe.create(5)
      .tap(x => { sideEffect = x; })
      .pipe(x => x * 2)
      .value();
    assert.strictEqual(result, 10);
    assert.strictEqual(sideEffect, 5);
  });

  it('should compose functions', () => {
    const fn = Pipe.compose(
      (x: number) => x * 2,
      (x: number) => x + 3
    );
    assert.strictEqual(fn(5), 13);
  });

  it('should pipe conditionally', () => {
    const result = Pipe.create(5)
      .pipeIf(true, x => x * 2)
      .pipeIf(false, x => x + 100)
      .value();
    assert.strictEqual(result, 10);
  });
});
