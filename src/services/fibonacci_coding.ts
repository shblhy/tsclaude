// Fibonacci coding: encodes positive integers using Zeckendorf representation
// Standard: bits are in order F(2), F(3), F(4)... (ascending), terminated with "11"
// F(2)=1, F(3)=2, F(4)=3, F(5)=5, ...
// Example: 1=F(2) -> bits=[1] -> "11"
// Example: 2=F(3) -> bits=[0,1] -> "011"
// Example: 4=F(4)+F(2) -> bits=[1,0,1] -> "1011" (terminated)

function getFibs(maxVal: number): number[] {
  // Start from F(2)=1, F(3)=2, ...
  const fibs: number[] = [1, 2];
  while (fibs[fibs.length - 1] <= maxVal) {
    const l = fibs.length;
    fibs.push(fibs[l - 1] + fibs[l - 2]);
  }
  return fibs;
}

export function fibonacciEncode(n: number): string {
  if (n < 1) throw new Error("Only positive integers supported");
  const fibs = getFibs(n);
  // Find the largest Fibonacci index <= n
  let idx = fibs.length - 1;
  while (idx > 0 && fibs[idx] > n) idx--;

  // Zeckendorf: greedy from largest to smallest
  const bits: number[] = new Array(idx + 1).fill(0);
  let remaining = n;
  for (let i = idx; i >= 0; i--) {
    if (fibs[i] <= remaining) {
      bits[i] = 1;
      remaining -= fibs[i];
    }
  }
  // bits[0] corresponds to F(2), bits[1] to F(3), etc.
  // Representation: LSB first (bits[0] is leftmost), then append terminator '1'
  return bits.join("") + "1";
}

export function fibonacciDecode(code: string): number {
  // Remove trailing terminator "1"
  const bits = code.slice(0, -1);
  const len = bits.length;
  const fibs = getFibs(Math.pow(2, len + 2));
  let value = 0;
  for (let i = 0; i < len; i++) {
    if (bits[i] === "1") {
      value += fibs[i];
    }
  }
  return value;
}

export function encodeSequence(numbers: number[]): string {
  return numbers.map(fibonacciEncode).join("");
}

export function decodeSequence(encoded: string): number[] {
  const result: number[] = [];
  let i = 0;
  while (i < encoded.length) {
    let j = i;
    // Look for "11" terminator (two consecutive 1s)
    while (j + 1 < encoded.length) {
      if (encoded[j] === "1" && encoded[j + 1] === "1") {
        const code = encoded.slice(i, j + 2);
        result.push(fibonacciDecode(code));
        i = j + 2;
        break;
      }
      j++;
    }
    if (j + 1 >= encoded.length) break;
  }
  return result;
}
