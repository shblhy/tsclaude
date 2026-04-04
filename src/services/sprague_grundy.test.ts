import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  mex,
  grundyNim,
  grundyGame,
  nimXor,
  isWinningPosition,
} from "./sprague_grundy.js";

describe("SpragueGrundy", () => {
  it("mex of empty set = 0", () => {
    assert.equal(mex(new Set()), 0);
  });

  it("mex of {0,1,2} = 3", () => {
    assert.equal(mex(new Set([0, 1, 2])), 3);
  });

  it("mex of {1,2,3} = 0 (missing 0)", () => {
    assert.equal(mex(new Set([1, 2, 3])), 0);
  });

  it("grundyNim: Nim pile of size n has grundy value n", () => {
    for (let n = 0; n <= 5; n++) {
      assert.equal(grundyNim(n), n);
    }
  });

  it("nimXor: XOR of grundy values determines winner", () => {
    // Three piles [3,4,5]: XOR = 3^4^5 = 2 ≠ 0 → first player wins
    assert.equal(nimXor([3, 4, 5]), 2);
    // [1,2,3]: XOR = 0 → second player wins
    assert.equal(nimXor([1, 2, 3]), 0);
  });

  it("isWinningPosition returns true when XOR ≠ 0", () => {
    assert.equal(isWinningPosition([3, 4, 5]), true);
    assert.equal(isWinningPosition([1, 2, 3]), false);
  });

  it("grundyGame with moves [1,2]: G(0)=0, G(1)=1, G(2)=2, G(3)=0", () => {
    // Subtraction game: can remove 1 or 2 stones
    const moves = [1, 2];
    assert.equal(grundyGame(0, moves), 0);
    assert.equal(grundyGame(1, moves), 1);
    assert.equal(grundyGame(2, moves), 2);
    assert.equal(grundyGame(3, moves), 0);
    assert.equal(grundyGame(4, moves), 1);
  });
});
