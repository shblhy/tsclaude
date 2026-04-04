export class SieveOfAtkin {
  private sieve: boolean[];
  private limit: number;

  constructor(limit: number) {
    this.limit = limit;
    this.sieve = new Array(limit + 1).fill(false);
    this.compute();
  }

  private compute(): void {
    if (this.limit >= 2) this.sieve[2] = true;
    if (this.limit >= 3) this.sieve[3] = true;

    for (let x = 1; x * x <= this.limit; x++) {
      for (let y = 1; y * y <= this.limit; y++) {
        let n = 4 * x * x + y * y;
        if (n <= this.limit && (n % 12 === 1 || n % 12 === 5)) {
          this.sieve[n] = !this.sieve[n];
        }
        n = 3 * x * x + y * y;
        if (n <= this.limit && n % 12 === 7) {
          this.sieve[n] = !this.sieve[n];
        }
        n = 3 * x * x - y * y;
        if (x > y && n <= this.limit && n % 12 === 11) {
          this.sieve[n] = !this.sieve[n];
        }
      }
    }

    for (let r = 5; r * r <= this.limit; r++) {
      if (this.sieve[r]) {
        const sq = r * r;
        for (let i = sq; i <= this.limit; i += sq) {
          this.sieve[i] = false;
        }
      }
    }
  }

  getPrimes(): number[] {
    const result: number[] = [];
    for (let i = 2; i <= this.limit; i++) {
      if (this.sieve[i]) result.push(i);
    }
    return result;
  }

  isPrime(n: number): boolean {
    if (n < 0 || n > this.limit) return false;
    return this.sieve[n];
  }
}
