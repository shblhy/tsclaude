export interface HuffmanNode {
  symbol?: string;
  freq: number;
  left?: HuffmanNode;
  right?: HuffmanNode;
}

export function buildHuffmanTree(freq: Map<string, number>): HuffmanNode | null {
  const heap: HuffmanNode[] = [...freq.entries()].map(([symbol, f]) => ({ symbol, freq: f }));
  if (heap.length === 0) return null;
  heap.sort((a, b) => a.freq - b.freq);
  while (heap.length > 1) {
    const left = heap.shift()!;
    const right = heap.shift()!;
    const parent: HuffmanNode = { freq: left.freq + right.freq, left, right };
    let i = 0;
    while (i < heap.length && heap[i].freq < parent.freq) i++;
    heap.splice(i, 0, parent);
  }
  return heap[0];
}

export function getCodes(node: HuffmanNode, prefix = "", map = new Map<string, string>()): Map<string, string> {
  if (node.symbol !== undefined) { map.set(node.symbol, prefix || "0"); return map; }
  if (node.left) getCodes(node.left, prefix + "0", map);
  if (node.right) getCodes(node.right, prefix + "1", map);
  return map;
}
