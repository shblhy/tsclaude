/**
 * StringCompression - 字符串压缩工具集
 *
 * 实现多种字符串压缩/编码算法：
 * - Run-Length Encoding (RLE) 游程编码
 * - Base62 编码（URL 安全的紧凑编码）
 * - Huffman 编码频率统计
 */

/**
 * 游程编码（RLE）压缩
 * 例："aaabbc" -> "3a2b1c"
 */
export function rleEncode(s: string): string {
  if (!s) return '';
  let result = '';
  let count = 1;

  for (let i = 1; i <= s.length; i++) {
    if (i < s.length && s[i] === s[i - 1]) {
      count++;
    } else {
      result += count + s[i - 1];
      count = 1;
    }
  }
  return result;
}

/**
 * 游程编码（RLE）解码
 * 例："3a2b1c" -> "aaabbc"
 */
export function rleDecode(s: string): string {
  let result = '';
  let i = 0;

  while (i < s.length) {
    let numStr = '';
    while (i < s.length && s[i] >= '0' && s[i] <= '9') {
      numStr += s[i++];
    }
    if (i < s.length) {
      result += s[i++].repeat(parseInt(numStr, 10) || 1);
    }
  }
  return result;
}

/**
 * Base62 编码（使用 0-9A-Za-z）
 */
const BASE62_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function base62Encode(num: number): string {
  if (num === 0) return '0';
  if (num < 0) throw new Error('Base62 does not support negative numbers');
  let result = '';
  while (num > 0) {
    result = BASE62_CHARS[num % 62] + result;
    num = Math.floor(num / 62);
  }
  return result;
}

export function base62Decode(str: string): number {
  let result = 0;
  for (const char of str) {
    const idx = BASE62_CHARS.indexOf(char);
    if (idx < 0) throw new Error(`Invalid Base62 character: ${char}`);
    result = result * 62 + idx;
  }
  return result;
}

/**
 * 字符频率统计（为 Huffman 编码准备）
 */
export function charFrequency(s: string): Map<string, number> {
  const freq = new Map<string, number>();
  for (const ch of s) {
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
  }
  return freq;
}
