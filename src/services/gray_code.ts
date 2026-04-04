// Gray code: binary reflected Gray code conversion and enumeration

/** Convert binary to Gray code */
export function binaryToGray(n: number): number {
  return n ^ (n >>> 1);
}

/** Convert Gray code to binary */
export function grayToBinary(gray: number): number {
  let mask = gray;
  while (mask > 0) {
    mask >>= 1;
    gray ^= mask;
  }
  return gray;
}

/** Generate all n-bit Gray codes in order */
export function grayCodeSequence(bits: number): number[] {
  const count = 1 << bits;
  return Array.from({ length: count }, (_, i) => binaryToGray(i));
}

/** Get the k-th Gray code (0-indexed) */
export function kthGrayCode(k: number): number {
  return binaryToGray(k);
}

/** Find the bit position that changes between consecutive Gray codes */
export function changedBit(k: number): number {
  // The bit that changes from gray(k-1) to gray(k) is determined by the lowest set bit of k
  if (k === 0) return -1;
  return 31 - Math.clz32(k & -k);
}

/** Balanced ternary Gray code helper - generates balanced ternary sequence */
export function ternaryGraySequence(digits: number): number[][] {
  if (digits === 0) return [[]];
  const smaller = ternaryGraySequence(digits - 1);
  const result: number[][] = [];
  for (let d = 0; d <= 2; d++) {
    const group = d % 2 === 0 ? smaller : [...smaller].reverse();
    for (const code of group) {
      result.push([d, ...code]);
    }
  }
  return result;
}

/** Check if a sequence is a valid Gray code (consecutive codes differ by 1 bit) */
export function isValidGrayCode(sequence: number[]): boolean {
  for (let i = 1; i < sequence.length; i++) {
    const diff = sequence[i] ^ sequence[i - 1];
    if (diff === 0 || (diff & (diff - 1)) !== 0) return false; // must be power of 2
  }
  return true;
}
