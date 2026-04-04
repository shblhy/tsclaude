/**
 * Huffman 编码
 * - buildHuffmanTree: 根据文本频率构建Huffman码表
 * - encodeText: 将文本编码为二进制字符串
 * - decodeText: 将二进制字符串解码为文本
 */

interface HNode {
  char?: string;
  freq: number;
  left?: HNode;
  right?: HNode;
}

export function buildHuffmanTree(text: string): Record<string, string> {
  const freq: Record<string, number> = {};
  for (const c of text) freq[c] = (freq[c] ?? 0) + 1;

  const nodes: HNode[] = Object.entries(freq).map(([char, f]) => ({ char, freq: f }));

  if (nodes.length === 1) {
    return { [nodes[0].char!]: "0" };
  }

  // 最小堆（用数组模拟）
  const pq = [...nodes];
  const getMin = () => {
    let minIdx = 0;
    for (let i = 1; i < pq.length; i++) {
      if (pq[i].freq < pq[minIdx].freq) minIdx = i;
    }
    return pq.splice(minIdx, 1)[0];
  };

  while (pq.length > 1) {
    const left = getMin();
    const right = getMin();
    pq.push({ freq: left.freq + right.freq, left, right });
  }

  const codes: Record<string, string> = {};
  const traverse = (node: HNode, code: string) => {
    if (node.char !== undefined) {
      codes[node.char] = code;
      return;
    }
    if (node.left) traverse(node.left, code + "0");
    if (node.right) traverse(node.right, code + "1");
  };
  traverse(pq[0], "");
  return codes;
}

export function encodeText(text: string, codes: Record<string, string>): string {
  return text.split("").map((c) => codes[c]).join("");
}

export function decodeText(encoded: string, codes: Record<string, string>): string {
  const reverse: Record<string, string> = {};
  for (const [char, code] of Object.entries(codes)) reverse[code] = char;

  let result = "";
  let current = "";
  for (const bit of encoded) {
    current += bit;
    if (current in reverse) {
      result += reverse[current];
      current = "";
    }
  }
  return result;
}
