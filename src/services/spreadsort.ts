// Spreadsort: hybrid radix+comparison sort; O(n * k/d) where k=key bits, d=digit bits

const RADIX_BITS = 8;
const RADIX = 1 << RADIX_BITS; // 256
const MASK = RADIX - 1;
const INSERTION_THRESHOLD = 16;

function insertionSort(a: number[], lo: number, hi: number): void {
  for (let i = lo + 1; i <= hi; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= lo && a[j] > key) { a[j+1] = a[j]; j--; }
    a[j+1] = key;
  }
}

function radixPass(input: number[], output: number[], shift: number, n: number): void {
  const count = new Int32Array(RADIX);
  for (let i = 0; i < n; i++) count[(input[i] >>> shift) & MASK]++;
  let pos = 0;
  for (let i = 0; i < RADIX; i++) { const c = count[i]; count[i] = pos; pos += c; }
  for (let i = 0; i < n; i++) {
    const bucket = (input[i] >>> shift) & MASK;
    output[count[bucket]++] = input[i];
  }
}

export function spreadsort(input: number[]): number[] {
  const n = input.length;
  if (n <= 1) return [...input];
  if (n <= INSERTION_THRESHOLD) {
    const a = [...input];
    insertionSort(a, 0, n - 1);
    return a;
  }

  // Handle negatives by splitting
  const pos: number[] = [], neg: number[] = [];
  for (const x of input) { if (x >= 0) pos.push(x); else neg.push(x); }

  // Sort non-negative with LSD radix sort
  const sortPos = lsdRadix(pos);
  // Sort negatives: negate, sort, reverse, negate back
  const absNeg = neg.map(x => -x);
  const sortedAbsNeg = lsdRadix(absNeg);
  const sortNeg = sortedAbsNeg.reverse().map(x => -x);

  return [...sortNeg, ...sortPos];
}

function lsdRadix(a: number[]): number[] {
  const n = a.length;
  if (n === 0) return [];
  let src = [...a];
  let dst = new Array(n);
  const passes = Math.ceil(32 / RADIX_BITS);
  for (let pass = 0; pass < passes; pass++) {
    radixPass(src, dst, pass * RADIX_BITS, n);
    [src, dst] = [dst, src];
  }
  return src;
}
