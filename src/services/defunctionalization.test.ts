import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  apply,
  MathFn,
  Add,
  Mul,
  Compose,
  Negate,
  evalFn,
  ListFn,
  MapFn,
  FilterFn,
  evalListFn,
} from "./defunctionalization.js";

describe("Defunctionalization - MathFunctions", () => {
  it("Add applies addition", () => {
    assert.equal(apply(Add(3), 5), 8);
    assert.equal(apply(Add(-1), 10), 9);
  });

  it("Mul applies multiplication", () => {
    assert.equal(apply(Mul(4), 6), 24);
    assert.equal(apply(Mul(0), 99), 0);
  });

  it("Negate negates", () => {
    assert.equal(apply(Negate(), 7), -7);
  });

  it("Compose chains two functions", () => {
    const addThenDouble = Compose(Mul(2), Add(1));
    assert.equal(apply(addThenDouble, 3), 8); // (3+1)*2
  });

  it("nested Compose", () => {
    const f = Compose(Add(10), Compose(Mul(3), Add(1)));
    assert.equal(apply(f, 2), 19); // (2+1)*3+10=19
  });

  it("evalFn as alternative interpreter", () => {
    assert.equal(evalFn(Add(5), 10), 15);
    assert.equal(evalFn(Compose(Mul(2), Add(3)), 4), 14);
  });
});

describe("Defunctionalization - ListFunctions", () => {
  it("MapFn transforms list elements", () => {
    const result = evalListFn(MapFn(Mul(2)), [1, 2, 3]);
    assert.deepEqual(result, [2, 4, 6]);
  });

  it("FilterFn keeps elements passing predicate (even)", () => {
    // Reuse MathFn: use Mul(1) as identity, filter where n % 2 === 0
    // We need a special predicate MathFn that returns 0 for odd, 1 for even
    const result = evalListFn(FilterFn("even"), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual(result, [2, 4, 6]);
  });

  it("MapFn then FilterFn chained", () => {
    const mapped = evalListFn(MapFn(Add(1)), [1, 2, 3]);  // [2,3,4]
    const filtered = evalListFn(FilterFn("even"), mapped);  // [2,4]
    assert.deepEqual(filtered, [2, 4]);
  });
});
