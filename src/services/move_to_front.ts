/**
 * MoveToFront - MTF transform for compression preprocessing.
 * Converts symbol sequences to index sequences where recently used symbols get small indices.
 * Used after BWT to improve run-length and entropy coding efficiency.
 */

/** MTF encode: convert symbol sequence to index sequence */
export function mtfEncode(symbols: string[], alphabet: string[]): number[] {
  const list = [...alphabet];
  return symbols.map(sym => {
    const idx = list.indexOf(sym);
    if (idx < 0) throw new Error(`Symbol '${sym}' not in alphabet`);
    list.splice(idx, 1);
    list.unshift(sym);
    return idx;
  });
}

/** MTF decode: convert index sequence back to symbol sequence */
export function mtfDecode(indices: number[], alphabet: string[]): string[] {
  const list = [...alphabet];
  return indices.map(idx => {
    const sym = list[idx];
    list.splice(idx, 1);
    list.unshift(sym);
    return sym;
  });
}
