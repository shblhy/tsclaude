// LZ77 compression: sliding window encoder/decoder
export interface LZ77Token {
  offset: number;  // distance back in window
  length: number;  // match length
  next: number;    // next literal char code (0 if end of input)
}

export class LZ77 {
  private readonly windowSize: number;
  private readonly lookaheadSize: number;

  constructor(windowSize = 255, lookaheadSize = 15) {
    this.windowSize = windowSize;
    this.lookaheadSize = lookaheadSize;
  }

  encode(input: Uint8Array | string): LZ77Token[] {
    const data = typeof input === 'string'
      ? new Uint8Array(input.split('').map(c => c.charCodeAt(0)))
      : input;
    const tokens: LZ77Token[] = [];
    let pos = 0;

    while (pos < data.length) {
      const windowStart = Math.max(0, pos - this.windowSize);
      const window = data.slice(windowStart, pos);
      const lookahead = data.slice(pos, pos + this.lookaheadSize);

      let bestOffset = 0;
      let bestLength = 0;

      for (let len = Math.min(this.lookaheadSize - 1, lookahead.length); len >= 1; len--) {
        const pattern = lookahead.slice(0, len);
        for (let i = 0; i <= window.length - len; i++) {
          let match = true;
          for (let j = 0; j < len; j++) {
            if (window[i + j] !== pattern[j]) { match = false; break; }
          }
          if (match) {
            bestOffset = window.length - i;
            bestLength = len;
            break;
          }
        }
        if (bestLength === len) break;
      }

      const nextChar = bestLength < data.length - pos ? data[pos + bestLength] : 0;
      tokens.push({ offset: bestOffset, length: bestLength, next: nextChar });
      pos += bestLength + 1;
    }

    return tokens;
  }

  decode(tokens: LZ77Token[]): Uint8Array {
    const output: number[] = [];
    for (const { offset, length, next } of tokens) {
      if (length > 0) {
        const start = output.length - offset;
        for (let i = 0; i < length; i++) {
          output.push(output[start + (i % offset)]);
        }
      }
      if (next !== 0 || tokens[tokens.length - 1].next !== 0) {
        output.push(next);
      }
    }
    return new Uint8Array(output);
  }

  compressString(s: string): LZ77Token[] {
    return this.encode(s);
  }

  decompressToString(tokens: LZ77Token[]): string {
    // Reconstruct from tokens, last token next=0 means end of data
    const output: number[] = [];
    for (let t = 0; t < tokens.length; t++) {
      const { offset, length, next } = tokens[t];
      if (length > 0) {
        const start = output.length - offset;
        for (let i = 0; i < length; i++) {
          output.push(output[start + (i % offset)]);
        }
      }
      if (t < tokens.length - 1 || next !== 0) {
        output.push(next);
      }
    }
    return String.fromCharCode(...output);
  }
}
