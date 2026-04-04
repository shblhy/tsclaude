import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TournamentTree } from "./tournament_tree.js";

describe("TournamentTree", () => {
  it("should find minimum in array", () => {
    const tree = new TournamentTree([5, 3, 7, 1, 9, 2, 8]);
    assert.equal(tree.getWinner(), 1);
  });

  it("should update value and maintain tournament", () => {
    const tree = new TournamentTree([5, 3, 7, 1, 9, 2, 8]);
    tree.update(3, 100); // change index 3 (value 1) to 100
    assert.equal(tree.getWinner(), 2); // now 2 is minimum
  });

  it("should handle array of size 1", () => {
    const tree = new TournamentTree([42]);
    assert.equal(tree.getWinner(), 42);
  });

  it("should handle array of size 2", () => {
    const tree = new TournamentTree([10, 5]);
    assert.equal(tree.getWinner(), 5);
    tree.update(1, 20); // change index 1 (value 5) to 20
    assert.equal(tree.getWinner(), 10);
  });

  it("should support finding winner index", () => {
    const tree = new TournamentTree([8, 3, 6, 1, 5]);
    assert.equal(tree.getWinnerIndex(), 3); // value 1 is at index 3
  });

  it("should work with equal elements", () => {
    const tree = new TournamentTree([3, 3, 3, 3]);
    assert.equal(tree.getWinner(), 3);
  });

  it("should handle power-of-2 sizes", () => {
    const tree = new TournamentTree([4, 2, 6, 8]);
    assert.equal(tree.getWinner(), 2);
    tree.update(1, 10);
    assert.equal(tree.getWinner(), 4);
  });

  it("should support multiple updates", () => {
    const tree = new TournamentTree([1, 2, 3, 4, 5]);
    tree.update(0, 10); // [10, 2, 3, 4, 5]
    tree.update(4, 1); // [10, 2, 3, 4, 1]
    assert.equal(tree.getWinner(), 1);
    assert.equal(tree.getWinnerIndex(), 4);
  });
});
