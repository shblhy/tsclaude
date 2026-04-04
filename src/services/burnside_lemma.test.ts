import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { burnsideLemma, countNecklaces, countBracelet } from "./burnside_lemma.js";

describe("burnsideLemma", () => {
  it("counts distinct colorings under rotation group", () => {
    // Necklaces of length 3 with 2 colors: RRR, RRG, RGG, GGG = 4
    const count = countNecklaces(3, 2);
    assert.equal(count, 4n);
  });

  it("counts necklaces of length 4 with 2 colors", () => {
    // 6 distinct necklaces: RRRR, RRRG, RRGR, RGRG, RGGG, GGGG -> actually 6
    const count = countNecklaces(4, 2);
    assert.equal(count, 6n);
  });

  it("counts necklaces of length 1", () => {
    const count = countNecklaces(1, 3);
    assert.equal(count, 3n);
  });

  it("counts necklaces with 1 color", () => {
    const count = countNecklaces(5, 1);
    assert.equal(count, 1n);
  });

  it("counts bracelets (with reflection) for n=3", () => {
    // Bracelets of length 3 with 2 colors: 4 (same as necklaces for odd n)
    const count = countBracelet(3, 2);
    assert.equal(count, 4n);
  });

  it("counts bracelets for n=4 with 2 colors", () => {
    // 6 bracelets
    const count = countBracelet(4, 2);
    assert.equal(count, 6n);
  });

  it("handles large inputs with BigInt", () => {
    const count = countNecklaces(12, 3);
    assert.ok(count > 0n);
  });

  it("burnside direct computation", () => {
    // Square with 4 rotations, 2 colors: (2^4 + 2^1 + 2^2 + 2^1) / 4 = (16+2+4+2)/4 = 6
    const fixedPoints = [16n, 2n, 4n, 2n]; // fixed points for each group element
    const result = burnsideLemma(fixedPoints);
    assert.equal(result, 6n);
  });
});
