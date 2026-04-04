/**
 * HammingCode - Hamming(7,4) error-correcting code
 * Encodes 4 data bits into 7 bits with 3 parity bits for single-bit error correction.
 */

/** Encode 4 data bits into Hamming(7,4) codeword */
export function hammingEncode(data: number[]): number[] {
  const [d1, d2, d3, d4] = data;
  const code = new Array(7).fill(0);
  // data bits at positions 3,5,6,7 (1-indexed) => indices 2,4,5,6
  code[2] = d1;
  code[4] = d2;
  code[5] = d3;
  code[6] = d4;
  // parity bits at positions 1,2,4 (1-indexed) => indices 0,1,3
  code[0] = code[2] ^ code[4] ^ code[6]; // p1 covers 1,3,5,7
  code[1] = code[2] ^ code[5] ^ code[6]; // p2 covers 2,3,6,7
  code[3] = code[4] ^ code[5] ^ code[6]; // p4 covers 4,5,6,7
  return code;
}

/** Detect error position in Hamming(7,4) codeword (0 = no error, 1-7 = error position) */
export function hammingDetect(code: number[]): number {
  const s1 = code[0] ^ code[2] ^ code[4] ^ code[6];
  const s2 = code[1] ^ code[2] ^ code[5] ^ code[6];
  const s4 = code[3] ^ code[4] ^ code[5] ^ code[6];
  return s1 + s2 * 2 + s4 * 4;
}

/** Decode Hamming(7,4) codeword, correcting single-bit errors */
export function hammingDecode(code: number[]): { data: number[]; errorPosition: number } {
  const corrected = [...code];
  const pos = hammingDetect(corrected);
  if (pos !== 0) {
    corrected[pos - 1] ^= 1;
  }
  return {
    data: [corrected[2], corrected[4], corrected[5], corrected[6]],
    errorPosition: pos,
  };
}
