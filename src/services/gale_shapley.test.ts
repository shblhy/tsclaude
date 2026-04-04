import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { galeShapley } from "./gale_shapley.js";

describe("galeShapley", () => {
  it("should produce stable matching", () => {
    const menPrefs = [[0,1],[1,0]]; // man 0 prefers woman 0, man 1 prefers woman 1
    const womenPrefs = [[0,1],[0,1]]; // both women prefer man 0
    const matching = galeShapley(menPrefs, womenPrefs);
    // stable: man 0 gets woman 0 (his first choice, her first choice)
    assert.equal(matching[0], 0);
    assert.equal(matching[1], 1);
  });

  it("should handle 3x3 case", () => {
    const menPrefs = [[0,1,2],[0,2,1],[1,0,2]];
    const womenPrefs = [[2,1,0],[0,2,1],[1,0,2]];
    const matching = galeShapley(menPrefs, womenPrefs);
    // Verify it's a valid perfect matching
    const used = new Set(matching);
    assert.equal(used.size, 3);
  });

  it("should be stable", () => {
    const menPrefs = [[0,1],[1,0]];
    const womenPrefs = [[1,0],[0,1]];
    const matching = galeShapley(menPrefs, womenPrefs);
    // Verify stability: no blocking pair
    const n = 2;
    let stable = true;
    for (let m = 0; m < n; m++) {
      for (let w = 0; w < n; w++) {
        if (matching[m] !== w) {
          const mPrefersW = menPrefs[m].indexOf(w) < menPrefs[m].indexOf(matching[m]);
          const wPrefersM = womenPrefs[w].indexOf(m) < womenPrefs[w].indexOf(matching.indexOf(w));
          if (mPrefersW && wPrefersM) stable = false;
        }
      }
    }
    assert.equal(stable, true);
  });

  it("should handle 1x1 case", () => {
    const matching = galeShapley([[0]], [[0]]);
    assert.equal(matching[0], 0);
  });
});
