export class EulerPhiSieve {
  private phiArr: number[];

  constructor(limit: number) {
    this.phiArr = new Array(limit + 1);
    for (let i = 0; i <= limit; i++) this.phiArr[i] = i;
    for (let i = 2; i <= limit; i++) {
      if (this.phiArr[i] === i) { // i is prime
        for (let j = i; j <= limit; j += i) {
          this.phiArr[j] -= Math.floor(this.phiArr[j] / i);
        }
      }
    }
  }

  phi(n: number): number {
    return this.phiArr[n];
  }

  getAll(): number[] {
    return [...this.phiArr];
  }
}
