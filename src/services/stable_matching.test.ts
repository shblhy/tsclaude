import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { stableMatching } from "./stable_matching.js";

describe("stableMatching", () => {
  it("matches 3 pairs correctly", () => {
    // proposers prefer: 0->[1,0,2], 1->[0,1,2], 2->[0,1,2]
    // acceptors prefer: 0->[0,1,2], 1->[0,1,2], 2->[0,1,2]
    const propPref = [[1, 0, 2], [0, 1, 2], [0, 1, 2]];
    const accPref =  [[0, 1, 2], [0, 1, 2], [0, 1, 2]];
    const match = stableMatching(propPref, accPref);
    // Everyone matched
    assert.equal(match.length, 3);
    assert.ok(match.every((m) => m >= 0));
  });

  it("produces stable matching - no blocking pair", () => {
    const propPref = [[0, 1, 2], [1, 0, 2], [0, 2, 1]];
    const accPref  = [[1, 0, 2], [0, 1, 2], [0, 1, 2]];
    const match = stableMatching(propPref, accPref);
    const n = propPref.length;
    // Build acceptor match inverse
    const accMatch = new Array(n).fill(-1);
    for (let p = 0; p < n; p++) accMatch[match[p]] = p;
    // Check stability
    for (let p = 0; p < n; p++) {
      const pPartner = match[p];
      for (const a of propPref[p]) {
        if (a === pPartner) break; // p prefers pPartner
        // p prefers a over pPartner; check if a prefers p over current
        const aRankP = accPref[a].indexOf(p);
        const aRankCurrent = accPref[a].indexOf(accMatch[a]);
        assert.ok(aRankCurrent < aRankP, `Blocking pair: proposer ${p} and acceptor ${a}`);
      }
    }
  });

  it("handles single pair", () => {
    const match = stableMatching([[0]], [[0]]);
    assert.deepEqual(match, [0]);
  });
});
