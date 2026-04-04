import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Coyoneda,
  liftCoyoneda,
  lowerCoyoneda,
  mapCoyoneda,
  hoistCoyoneda,
} from "./coyoneda.js";

describe("Coyoneda", () => {
  it("lifts a value into Coyoneda", () => {
    const cy = liftCoyoneda([1, 2, 3]);
    assert.ok(cy !== null);
    assert.equal(cy.tag, "Coyoneda");
  });

  it("lowers back to the original functor", () => {
    const arr = [10, 20, 30];
    const cy = liftCoyoneda(arr);
    const result = lowerCoyoneda(cy, (x: number[]) => x.map(cy.f));
    assert.deepEqual(result, [10, 20, 30]);
  });

  it("fuses multiple maps into one via Coyoneda", () => {
    const arr = [1, 2, 3];
    const cy1 = liftCoyoneda(arr);
    const cy2 = mapCoyoneda(cy1, (x: number) => x * 2);
    const cy3 = mapCoyoneda(cy2, (x: number) => x + 1);
    // Only one actual fmap call at the end
    const result = lowerCoyoneda(cy3, (x: number[]) => x.map(cy3.f));
    assert.deepEqual(result, [3, 5, 7]);
  });

  it("map does not apply function immediately", () => {
    let callCount = 0;
    const arr = [1, 2, 3];
    const cy = liftCoyoneda(arr);
    const mapped = mapCoyoneda(cy, (x: number) => { callCount++; return x * 10; });
    // callCount should still be 0 - not applied yet
    assert.equal(callCount, 0);
    // Now apply
    lowerCoyoneda(mapped, (x: number[]) => x.map(mapped.f));
    assert.equal(callCount, 3);
  });

  it("hoistCoyoneda changes the functor", () => {
    const arr = [5, 6, 7];
    const cy = liftCoyoneda(arr);
    // hoist to a Set-like structure
    const hoisted = hoistCoyoneda(cy, (x: number[]) => new Set(x));
    const result = lowerCoyoneda(hoisted, (s: Set<number>) => {
      const out = new Set<number>();
      s.forEach((v) => out.add(hoisted.f(v)));
      return out;
    });
    assert.deepEqual(result, new Set([5, 6, 7]));
  });

  it("identity map returns same values", () => {
    const arr = [100, 200];
    const cy = liftCoyoneda(arr);
    const mapped = mapCoyoneda(cy, (x: number) => x);
    const result = lowerCoyoneda(mapped, (x: number[]) => x.map(mapped.f));
    assert.deepEqual(result, [100, 200]);
  });
});
