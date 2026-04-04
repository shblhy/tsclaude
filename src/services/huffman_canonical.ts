interface HeapNode {
  symbol?: string;
  freq: number;
  left?: HeapNode;
  right?: HeapNode;
}

function buildTree(freqs: Record<string, number>): HeapNode {
  const nodes: HeapNode[] = Object.entries(freqs).map(([symbol, freq]) => ({ symbol, freq }));
  
  while (nodes.length > 1) {
    nodes.sort((a, b) => a.freq - b.freq);
    const left = nodes.shift()!;
    const right = nodes.shift()!;
    nodes.push({ freq: left.freq + right.freq, left, right });
  }
  return nodes[0];
}

function getCodeLengths(node: HeapNode, depth: number, lengths: Map<string, number>): void {
  if (node.symbol !== undefined) {
    lengths.set(node.symbol, depth);
    return;
  }
  if (node.left) getCodeLengths(node.left, depth + 1, lengths);
  if (node.right) getCodeLengths(node.right, depth + 1, lengths);
}

export function buildCanonicalHuffman(freqs: Record<string, number>): Map<string, string> {
  const symbols = Object.keys(freqs);
  if (symbols.length === 1) {
    return new Map([[symbols[0], '0']]);
  }

  const root = buildTree(freqs);
  const lengths = new Map<string, number>();
  getCodeLengths(root, 0, lengths);

  // Sort by length, then lexicographically
  const sorted = [...lengths.entries()].sort((a, b) => {
    if (a[1] !== b[1]) return a[1] - b[1];
    return a[0] < b[0] ? -1 : 1;
  });

  // Assign canonical codes
  const codes = new Map<string, string>();
  let code = 0;
  let prevLen = 0;
  
  for (const [sym, len] of sorted) {
    code = code << (len - prevLen);
    codes.set(sym, code.toString(2).padStart(len, '0'));
    code++;
    prevLen = len;
  }

  return codes;
}
