import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Matrix } from './matrix.ts';

describe('Matrix', () => {
  it('creates zero matrix', () => {
    const m = new Matrix(2, 3);
    assert.equal(m.get(0, 0), 0);
    assert.equal(m.rows, 2);
    assert.equal(m.cols, 3);
  });

  it('identity matrix has diagonal ones', () => {
    const I = Matrix.identity(3);
    assert.equal(I.get(0, 0), 1);
    assert.equal(I.get(1, 1), 1);
    assert.equal(I.get(0, 1), 0);
  });

  it('add matrices', () => {
    const a = Matrix.fromArray([[1, 2], [3, 4]]);
    const b = Matrix.fromArray([[5, 6], [7, 8]]);
    const c = a.add(b);
    assert.deepEqual(c.toArray(), [[6, 8], [10, 12]]);
  });

  it('multiply matrices', () => {
    const a = Matrix.fromArray([[1, 2], [3, 4]]);
    const b = Matrix.fromArray([[2, 0], [1, 3]]);
    const c = a.multiply(b);
    assert.deepEqual(c.toArray(), [[4, 6], [10, 12]]);
  });

  it('transpose swaps rows and cols', () => {
    const m = Matrix.fromArray([[1, 2, 3], [4, 5, 6]]);
    const t = m.transpose();
    assert.equal(t.rows, 3);
    assert.equal(t.cols, 2);
    assert.equal(t.get(0, 1), 4);
  });

  it('scale multiplies all elements', () => {
    const m = Matrix.fromArray([[1, 2], [3, 4]]);
    const s = m.scale(2);
    assert.deepEqual(s.toArray(), [[2, 4], [6, 8]]);
  });

  it('det2 computes 2x2 determinant', () => {
    const m = Matrix.fromArray([[3, 8], [4, 6]]);
    assert.equal(m.det2(), 3 * 6 - 8 * 4); // -14
  });

  it('throws for dimension mismatch in add', () => {
    const a = new Matrix(2, 2);
    const b = new Matrix(2, 3);
    assert.throws(() => a.add(b));
  });
});
