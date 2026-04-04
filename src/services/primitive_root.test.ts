import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  primitiveRoot,
  isPrimitiveRoot,
  allPrimitiveRoots,
  orderOf,
} from "./primitive_root.js";

describe("PrimitiveRoot", () => {
  it("order of 2 mod 7 is 3 (2^3=8≡1)", () => {
    assert.equal(orderOf(2, 7), 3);
  });

  it("order of 3 mod 7 is 6 (3 is primitive root mod 7)", () => {
    assert.equal(orderOf(3, 7), 6);
  });

  it("isPrimitiveRoot: 3 is primitive root mod 7", () => {
    assert.equal(isPrimitiveRoot(3, 7), true);
  });

  it("isPrimitiveRoot: 2 is NOT primitive root mod 7", () => {
    assert.equal(isPrimitiveRoot(2, 7), false);
  });

  it("primitiveRoot finds smallest primitive root mod 7 = 3", () => {
    assert.equal(primitiveRoot(7), 3);
  });

  it("primitiveRoot mod 5 = 2", () => {
    assert.equal(primitiveRoot(5), 2);
  });

  it("allPrimitiveRoots mod 7 are {3,5} (φ(φ(7))=φ(6)=2 roots)", () => {
    const roots = allPrimitiveRoots(7);
    assert.equal(roots.length, 2); // φ(6) = 2
    for (const r of roots) assert.equal(isPrimitiveRoot(r, 7), true);
  });

  it("primitiveRoot mod 2 = 1", () => {
    assert.equal(primitiveRoot(2), 1);
  });
});
