/**
 * MerkleTree - Merkle 树数据结构
 *
 * 支持：
 * - 从叶子节点构建完整 Merkle 树
 * - 获取根哈希
 * - 生成包含证明（Merkle Proof）
 * - 验证叶子节点的包含证明
 */

import { createHash } from "node:crypto";

export interface ProofNode {
  hash: string;
  position: "left" | "right";
}

function hash(data: string): string {
  return createHash("sha256").update(data).digest("hex");
}

function combineHash(left: string, right: string): string {
  return hash(left + right);
}

export class MerkleTree {
  private leaves: string[];
  private layers: string[][];

  constructor(data: string[]) {
    if (data.length === 0) throw new Error("MerkleTree requires at least one leaf");
    this.leaves = data.map(hash);
    this.layers = this.buildLayers(this.leaves);
  }

  private buildLayers(leaves: string[]): string[][] {
    const layers: string[][] = [leaves];
    let current = leaves;
    while (current.length > 1) {
      const next: string[] = [];
      for (let i = 0; i < current.length; i += 2) {
        const left = current[i];
        const right = i + 1 < current.length ? current[i + 1] : left;
        next.push(combineHash(left, right));
      }
      layers.push(next);
      current = next;
    }
    return layers;
  }

  /** 获取根哈希 */
  getRoot(): string {
    return this.layers[this.layers.length - 1][0];
  }

  /** 获取叶子数量 */
  leafCount(): number {
    return this.leaves.length;
  }

  /** 生成指定索引叶子的包含证明 */
  getProof(index: number): ProofNode[] {
    if (index < 0 || index >= this.leaves.length) {
      throw new Error(`Index ${index} out of bounds`);
    }
    const proof: ProofNode[] = [];
    let idx = index;
    for (let layer = 0; layer < this.layers.length - 1; layer++) {
      const currentLayer = this.layers[layer];
      const isLeft = idx % 2 === 0;
      const siblingIdx = isLeft ? idx + 1 : idx - 1;
      const sibling = siblingIdx < currentLayer.length ? currentLayer[siblingIdx] : currentLayer[idx];
      proof.push({ hash: sibling, position: isLeft ? "right" : "left" });
      idx = Math.floor(idx / 2);
    }
    return proof;
  }

  /** 验证叶子节点的包含证明 */
  verify(data: string, proof: ProofNode[], root: string): boolean {
    let current = hash(data);
    for (const node of proof) {
      if (node.position === "right") {
        current = combineHash(current, node.hash);
      } else {
        current = combineHash(node.hash, current);
      }
    }
    return current === root;
  }
}
