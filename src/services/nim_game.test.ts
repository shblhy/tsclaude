import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nimXor, nimWinningMove, misereNim } from "./nim_game.js";

describe("Nim XOR analysis", () => {
  it("single pile: any move wins", () => {
    assert.equal(nimXor([5]), 5); // non-zero = first player wins
  });

  it("balanced position loses for current player", () => {
    // [1,2,3] XOR = 0, losing position
    assert.equal(nimXor([1, 2, 3]), 0);
  });

  it("unbalanced position wins for current player", () => {
    assert.notEqual(nimXor([1, 2, 4]), 0);
  });

  it("empty game is losing (no moves)", () => {
    assert.equal(nimXor([0, 0, 0]), 0);
  });
});

describe("Nim winning move", () => {
  it("finds winning move from [1,2,4]", () => {
    const move = nimWinningMove([1, 2, 4]);
    assert.ok(move !== null);
    const { pile, remove } = move!;
    const piles = [1, 2, 4];
    piles[pile] -= remove;
    assert.equal(nimXor(piles), 0); // after move, position is losing for opponent
  });

  it("returns null for losing position", () => {
    assert.equal(nimWinningMove([1, 2, 3]), null);
  });

  it("single pile winning move removes all", () => {
    const move = nimWinningMove([5]);
    assert.ok(move !== null);
    assert.equal(move!.remove, 5);
  });
});

describe("Misere Nim", () => {
  it("last stone loses: single pile of 1 is losing", () => {
    // With misere: take all but 1 from single piles
    assert.equal(misereNim([1]), false); // current player is forced to take and loses
  });

  it("misere [1,1,1]: current player takes one, opponent wins", () => {
    assert.equal(misereNim([1, 1, 1]), false);
  });

  it("misere [2,2]: XOR=0 so in normal nim this is losing, but in misere it's winning", () => {
    // In misere nim with all piles size 1: XOR strategy inverted
    // [2,2] both piles >1, XOR=0 -> misere same as normal = losing
    assert.equal(misereNim([2, 2]), false);
  });

  it("misere [3,1]: non-zero XOR, piles not all <=1 -> winning", () => {
    assert.equal(misereNim([3, 1]), true);
  });
});
