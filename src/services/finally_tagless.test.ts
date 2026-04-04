import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Expr,
  evalInterp,
  prettyInterp,
  countOpsInterp,
  Lit,
  Add,
  Mul,
  Neg,
  ifNonZero,
} from "./finally_tagless.js";

describe("FinallyTagless", () => {
  // Same expression, different interpreters

  it("evaluates literal", () => {
    const e = Lit(evalInterp, 42);
    assert.equal(e, 42);
  });

  it("evaluates addition", () => {
    const e = Add(evalInterp, Lit(evalInterp, 3), Lit(evalInterp, 4));
    assert.equal(e, 7);
  });

  it("evaluates multiplication", () => {
    const e = Mul(evalInterp, Lit(evalInterp, 5), Lit(evalInterp, 6));
    assert.equal(e, 30);
  });

  it("evaluates negation", () => {
    const e = Neg(evalInterp, Lit(evalInterp, 10));
    assert.equal(e, -10);
  });

  it("evaluates compound expression", () => {
    // (3 + 4) * -(2)  = 7 * -2 = -14
    const e = Mul(evalInterp,
      Add(evalInterp, Lit(evalInterp, 3), Lit(evalInterp, 4)),
      Neg(evalInterp, Lit(evalInterp, 2))
    );
    assert.equal(e, -14);
  });

  it("pretty-prints literal", () => {
    const e = Lit(prettyInterp, 42);
    assert.equal(e, "42");
  });

  it("pretty-prints expression", () => {
    const e = Add(prettyInterp,
      Lit(prettyInterp, 3),
      Mul(prettyInterp, Lit(prettyInterp, 4), Lit(prettyInterp, 5))
    );
    assert.equal(e, "(3 + (4 * 5))");
  });

  it("counts operations", () => {
    const e = Add(countOpsInterp,
      Mul(countOpsInterp, Lit(countOpsInterp, 1), Lit(countOpsInterp, 2)),
      Neg(countOpsInterp, Lit(countOpsInterp, 3))
    );
    assert.equal(e, 3); // Add + Mul + Neg
  });

  it("ifNonZero selects branch", () => {
    const nonZero = ifNonZero(evalInterp, Lit(evalInterp, 5),
      Lit(evalInterp, 100), Lit(evalInterp, 0));
    assert.equal(nonZero, 100);

    const isZero = ifNonZero(evalInterp, Lit(evalInterp, 0),
      Lit(evalInterp, 100), Lit(evalInterp, -1));
    assert.equal(isZero, -1);
  });
});
