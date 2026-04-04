import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KineticHeap } from "./kinetic_heap.js";

describe("KineticHeap", () => {
  it("maintains maximum at time 0", () => {
    const kh = new KineticHeap();
    // Element with value = a + b*t
    kh.insert(0, 5, 1);  // 5 + 1*t
    kh.insert(1, 3, 3);  // 3 + 3*t
    kh.insert(2, 8, 0);  // 8 + 0*t

    // At t=0: values are 5, 3, 8 => max is 8
    assert.equal(kh.findMax(0), 8);
  });

  it("updates maximum as time advances", () => {
    const kh = new KineticHeap();
    kh.insert(0, 10, -2); // 10 - 2t
    kh.insert(1, 2, 3);   // 2 + 3t

    // At t=0: max = 10
    assert.equal(kh.findMax(0), 10);
    // At t=3: 10-6=4 vs 2+9=11 => max=11
    assert.equal(kh.findMax(3), 11);
    // At t=10: 10-20=-10 vs 2+30=32 => max=32
    assert.equal(kh.findMax(10), 32);
  });

  it("handles three competing elements", () => {
    const kh = new KineticHeap();
    kh.insert(0, 0, 3);   // 3t
    kh.insert(1, 6, 1);   // 6 + t
    kh.insert(2, 12, 0);  // 12

    // At t=0: 0, 6, 12 => max=12
    assert.equal(kh.findMax(0), 12);
    // At t=2: 6, 8, 12 => max=12
    assert.equal(kh.findMax(2), 12);
    // At t=5: 15, 11, 12 => max=15
    assert.equal(kh.findMax(5), 15);
  });
});
