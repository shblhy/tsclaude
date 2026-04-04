/**
 * LZ77 Compression Algorithm
 * Sliding window compression: encodes input as (offset, length, nextChar) tokens.
 * offset: distance back into search buffer where match starts
 * length: length of the match (0 = literal)
 * next: the character following the match
 */

export interface LZ77Token {
  offset: number;
  length: number;
  next: string;
}

export function lz77Encode(
  input: string,
  windowSize = 255,
  lookaheadSize = 15,
): LZ77Token[] {
  const tokens: LZ77Token[] = [];
  let pos = 0;

  while (pos < input.length) {
    const windowStart = Math.max(0, pos - windowSize);
    const searchBuf = input.slice(windowStart, pos);
    const lookahead = input.slice(pos, pos + lookaheadSize);

    let bestOffset = 0;
    let bestLength = 0;

    for (let len = Math.min(lookahead.length, lookaheadSize); len >= 1; len--) {
      const pattern = lookahead.slice(0, len);
      const idx = searchBuf.lastIndexOf(pattern);
      if (idx !== -1) {
        bestOffset = searchBuf.length - idx;
        bestLength = len;
        break;
      }
    }

    if (bestLength > 0) {
      const next = pos + bestLength < input.length ? input[pos + bestLength] : '';
      tokens.push({ offset: bestOffset, length: bestLength, next });
      pos += bestLength + (next ? 1 : 0);
    } else {
      tokens.push({ offset: 0, length: 0, next: input[pos] });
      pos++;
    }
  }

  return tokens;
}

export function lz77Decode(tokens: LZ77Token[]): string {
  let output = '';

  for (const token of tokens) {
    if (token.length > 0) {
      const start = output.length - token.offset;
      for (let i = 0; i < token.length; i++) {
        output += output[start + i];
      }
    }
    if (token.next) output += token.next;
  }

  return output;
}

export function lz77CompressionRatio(input: string): number {
  const tokens = lz77Encode(input);
  // Each token is (offset: 1 byte, length: 1 byte, next: 1 byte) = 3 bytes
  const compressedSize = tokens.length * 3;
  const originalSize = input.length;
  return compressedSize / originalSize;
}
