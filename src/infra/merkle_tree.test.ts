import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MerkleTree } from './merkle_tree';

describe('MerkleTree', () => {
  it('should build tree from leaves', () => {
    const leaves = ['a', 'b', 'c', 'd'];
    const tree = new MerkleTree(leaves);

    assert.ok(tree.getRoot());
  });

  it('should verify valid proof', () => {
    const leaves = ['a', 'b', 'c', 'd'];
    const tree = new MerkleTree(leaves);

    const proof = tree.getProof(0);
    const verified = tree.verify(proof, 'a', tree.getRoot());

    assert.strictEqual(verified, true);
  });

  it('should reject invalid proof', () => {
    const leaves = ['a', 'b', 'c', 'd'];
    const tree = new MerkleTree(leaves);

    const proof = tree.getProof(0);
    const verified = tree.verify(proof, 'x', tree.getRoot());

    assert.strictEqual(verified, false);
  });

  it('should handle single leaf', () => {
    const tree = new MerkleTree(['a']);
    const root = tree.getRoot();

    assert.ok(root);
    assert.strictEqual(tree.verify([], 'a', root), true);
  });

  it('should handle odd number of leaves', () => {
    const leaves = ['a', 'b', 'c'];
    const tree = new MerkleTree(leaves);

    const proof = tree.getProof(1);
    const verified = tree.verify(proof, 'b', tree.getRoot());

    assert.strictEqual(verified, true);
  });

  it('should generate different roots for different data', () => {
    const tree1 = new MerkleTree(['a', 'b', 'c']);
    const tree2 = new MerkleTree(['a', 'b', 'd']);

    assert.notStrictEqual(tree1.getRoot(), tree2.getRoot());
  });

  it('should verify all leaves', () => {
    const leaves = ['a', 'b', 'c', 'd'];
    const tree = new MerkleTree(leaves);
    const root = tree.getRoot();

    for (let i = 0; i < leaves.length; i++) {
      const proof = tree.getProof(i);
      const verified = tree.verify(proof, leaves[i], root);
      assert.strictEqual(verified, true);
    }
  });
});
