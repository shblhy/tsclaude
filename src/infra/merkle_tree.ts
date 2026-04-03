/**
 * 第1层：基础设施层 - Merkle Tree
 *
 * 核心职责：
 * - 构建 Merkle 树
 * - 生成验证证明
 * - 验证数据完整性
 */

import { createHash } from 'crypto';

interface ProofElement {
  hash: string;
  position: 'left' | 'right';
}

export class MerkleTree {
  private leaves: string[];
  private layers: string[][] = [];

  constructor(data: string[]) {
    this.leaves = data.map(d => this.hash(d));
    this.buildTree();
  }

  private hash(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }

  private buildTree(): void {
    if (this.leaves.length === 0) return;

    this.layers = [this.leaves];
    let currentLayer = this.leaves;

    while (currentLayer.length > 1) {
      const nextLayer: string[] = [];

      for (let i = 0; i < currentLayer.length; i += 2) {
        const left = currentLayer[i];
        const right = i + 1 < currentLayer.length ? currentLayer[i + 1] : left;
        const combined = this.hash(left + right);
        nextLayer.push(combined);
      }

      this.layers.push(nextLayer);
      currentLayer = nextLayer;
    }
  }

  getRoot(): string {
    if (this.layers.length === 0) return '';
    return this.layers[this.layers.length - 1][0];
  }

  getProof(index: number): ProofElement[] {
    const proof: ProofElement[] = [];
    let currentIndex = index;

    for (let i = 0; i < this.layers.length - 1; i++) {
      const layer = this.layers[i];
      const isRightNode = currentIndex % 2 === 1;
      const siblingIndex = isRightNode ? currentIndex - 1 : currentIndex + 1;

      if (siblingIndex < layer.length) {
        proof.push({
          hash: layer[siblingIndex],
          position: isRightNode ? 'left' : 'right',
        });
      }

      currentIndex = Math.floor(currentIndex / 2);
    }

    return proof;
  }

  verify(proof: ProofElement[], leaf: string, root: string): boolean {
    let computedHash = this.hash(leaf);

    for (const element of proof) {
      if (element.position === 'left') {
        computedHash = this.hash(element.hash + computedHash);
      } else {
        computedHash = this.hash(computedHash + element.hash);
      }
    }

    return computedHash === root;
  }
}
