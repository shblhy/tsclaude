import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MerkleTree } from "./merkle_tree.js";

describe("MerkleTree", () => {
  it("should build tree from leaves", () => {
    const tree = new MerkleTree(["a", "b", "c", "d"]);
    assert.ok(tree.getRoot().length > 0);
  });

  it("should produce same root for same data", () => {
    const tree1 = new MerkleTree(["x", "y", "z"]);
    const tree2 = new MerkleTree(["x", "y", "z"]);
    assert.equal(tree1.getRoot(), tree2.getRoot());
  });

  it("should produce different root for different data", () => {
    const tree1 = new MerkleTree(["a", "b"]);
    const tree2 = new MerkleTree(["a", "c"]);
    assert.notEqual(tree1.getRoot(), tree2.getRoot());
  });

  it("should verify valid proof", () => {
    const leaves = ["a", "b", "c", "d"];
    const tree = new MerkleTree(leaves);
    const proof = tree.getProof(0);
    assert.equal(tree.verify("a", proof, tree.getRoot()), true);
  });

  it("should reject invalid proof", () => {
    const tree = new MerkleTree(["a", "b", "c", "d"]);
    const proof = tree.getProof(0);
    assert.equal(tree.verify("z", proof, tree.getRoot()), false);
  });

  it("should handle single leaf", () => {
    const tree = new MerkleTree(["only"]);
    assert.ok(tree.getRoot().length > 0);
    const proof = tree.getProof(0);
    assert.equal(tree.verify("only", proof, tree.getRoot()), true);
  });

  it("should return leaf count", () => {
    const tree = new MerkleTree(["a", "b", "c"]);
    assert.equal(tree.leafCount(), 3);
  });
});
