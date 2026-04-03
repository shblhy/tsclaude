class HuffmanNode {
  constructor(
    public char: string | null,
    public freq: number,
    public left: HuffmanNode | null = null,
    public right: HuffmanNode | null = null
  ) {}
}

interface EncodedData {
  data: string;
  tree: HuffmanNode | null;
}

export class Huffman {
  static encode(text: string): EncodedData {
    if (text.length === 0) {
      return { data: '', tree: null };
    }

    const freqMap = new Map<string, number>();
    for (const char of text) {
      freqMap.set(char, (freqMap.get(char) || 0) + 1);
    }

    const tree = this.buildTree(freqMap);
    const codes = new Map<string, string>();
    this.buildCodes(tree, '', codes);

    let encoded = '';
    for (const char of text) {
      encoded += codes.get(char) || '';
    }

    return { data: encoded, tree };
  }

  static decode(data: string, tree: HuffmanNode | null): string {
    if (!tree || data.length === 0) return '';

    if (!tree.left && !tree.right) {
      return tree.char!.repeat(data.length);
    }

    let result = '';
    let current = tree;

    for (const bit of data) {
      current = bit === '0' ? current.left! : current.right!;

      if (!current.left && !current.right) {
        result += current.char;
        current = tree;
      }
    }

    return result;
  }

  private static buildTree(freqMap: Map<string, number>): HuffmanNode {
    const heap: HuffmanNode[] = [];

    for (const [char, freq] of freqMap) {
      heap.push(new HuffmanNode(char, freq));
    }

    heap.sort((a, b) => a.freq - b.freq);

    while (heap.length > 1) {
      const left = heap.shift()!;
      const right = heap.shift()!;
      const parent = new HuffmanNode(null, left.freq + right.freq, left, right);

      let i = 0;
      while (i < heap.length && heap[i].freq < parent.freq) {
        i++;
      }
      heap.splice(i, 0, parent);
    }

    return heap[0];
  }

  private static buildCodes(node: HuffmanNode | null, code: string, codes: Map<string, string>): void {
    if (!node) return;

    if (!node.left && !node.right && node.char !== null) {
      codes.set(node.char, code || '0');
      return;
    }

    this.buildCodes(node.left, code + '0', codes);
    this.buildCodes(node.right, code + '1', codes);
  }
}
