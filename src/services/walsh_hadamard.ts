export class WalshHadamard {
  transform(arr: number[]): number[] {
    const a = [...arr];
    const n = a.length;
    for (let len = 1; len < n; len <<= 1) {
      for (let i = 0; i < n; i += len << 1) {
        for (let j = 0; j < len; j++) {
          const u = a[i + j];
          const v = a[i + j + len];
          a[i + j] = u + v;
          a[i + j + len] = u - v;
        }
      }
    }
    return a;
  }

  inverseTransform(arr: number[]): number[] {
    const a = this.transform([...arr]);
    const n = a.length;
    return a.map(x => x / n);
  }

  xorConvolution(a: number[], b: number[]): number[] {
    const fa = this.transform([...a]);
    const fb = this.transform([...b]);
    const fc = fa.map((v, i) => v * fb[i]);
    return this.inverseTransform(fc);
  }
}
