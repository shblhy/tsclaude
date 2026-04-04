interface ModeResult {
  mode: number;
  frequency: number;
}

export class RangeModeQuery {
  private arr: number[];

  constructor(arr: number[]) {
    this.arr = arr;
  }

  // O(n) query for range mode (brute force for correctness)
  query(l: number, r: number): ModeResult {
    const freq = new Map<number, number>();
    let maxFreq = 0;
    let mode = this.arr[l];

    for (let i = l; i <= r; i++) {
      const f = (freq.get(this.arr[i]) ?? 0) + 1;
      freq.set(this.arr[i], f);
      if (f > maxFreq) {
        maxFreq = f;
        mode = this.arr[i];
      }
    }

    return { mode, frequency: maxFreq };
  }
}
