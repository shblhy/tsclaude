// LZ77 sliding-window compression
export interface LZ77Token {
  offset: number;   // distance back into window (0 = literal)
  length: number;   // match length (0 for literal)
  next: string;     // next character after the match
}

export function lz77Compress(input: string, windowSize = 255, lookaheadSize = 255): LZ77Token[] {
  const tokens: LZ77Token[] = [];
  let pos = 0;

  while (pos < input.length) {
    let bestOffset = 0;
    let bestLength = 0;

    const windowStart = Math.max(0, pos - windowSize);
    const lookaheadEnd = Math.min(pos + lookaheadSize, input.length);

    for (let i = windowStart; i < pos; i++) {
      let len = 0;
      while (pos + len < lookaheadEnd && input[i + len] === input[pos + len]) {
        len++;
      }
      if (len > bestLength) {
        bestLength = len;
        bestOffset = pos - i;
      }
    }

    const nextChar = pos + bestLength < input.length ? input[pos + bestLength] : "";
    tokens.push({ offset: bestOffset, length: bestLength, next: nextChar });
    pos += bestLength + 1;
  }

  return tokens;
}

export function lz77Decompress(tokens: LZ77Token[]): string {
  let result = "";

  for (const { offset, length, next } of tokens) {
    if (length > 0) {
      const start = result.length - offset;
      for (let i = 0; i < length; i++) {
        result += result[start + (i % offset)];
      }
    }
    result += next;
  }

  return result;
}
