// LZ77 lossless compression algorithm
// Token format: { offset: number, length: number, next: string }
// offset=0, length=0 means literal character 'next'

export interface LZ77Token {
  offset: number; // distance back into the window
  length: number; // number of characters to copy
  next: string;   // literal next character (empty string at end)
}

/**
 * LZ77 encoding with configurable window and lookahead sizes.
 */
export function lz77Encode(
  input: string,
  windowSize = 255,
  maxMatchLen = 255
): LZ77Token[] {
  const tokens: LZ77Token[] = [];
  let pos = 0;
  while (pos < input.length) {
    let bestOffset = 0;
    let bestLength = 0;
    const winStart = Math.max(0, pos - windowSize);
    // Find longest match in the sliding window
    for (let i = winStart; i < pos; i++) {
      let len = 0;
      while (
        len < maxMatchLen &&
        pos + len < input.length &&
        input[i + len] === input[pos + len]
      ) {
        len++;
      }
      if (len > bestLength) {
        bestLength = len;
        bestOffset = pos - i;
      }
    }
    const nextChar = pos + bestLength < input.length
      ? input[pos + bestLength]
      : "";
    tokens.push({ offset: bestOffset, length: bestLength, next: nextChar });
    pos += bestLength + (nextChar.length > 0 ? 1 : 0);
  }
  return tokens;
}

/**
 * LZ77 decoding: reconstruct original string from tokens.
 */
export function lz77Decode(tokens: LZ77Token[]): string {
  let output = "";
  for (const token of tokens) {
    if (token.length > 0) {
      const start = output.length - token.offset;
      for (let i = 0; i < token.length; i++) {
        output += output[start + i];
      }
    }
    output += token.next;
  }
  return output;
}
