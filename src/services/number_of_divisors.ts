export class NumberOfDivisors {
  count(n: number): number {
    if (n <= 0) return 0;
    let cnt = 0;
    for (let i = 1; i * i <= n; i++) {
      if (n % i === 0) {
        cnt += i === n / i ? 1 : 2;
      }
    }
    return cnt;
  }

  getDivisors(n: number): number[] {
    const divs: number[] = [];
    for (let i = 1; i * i <= n; i++) {
      if (n % i === 0) {
        divs.push(i);
        if (i !== n / i) divs.push(n / i);
      }
    }
    return divs.sort((a, b) => a - b);
  }

  sigma(n: number): number {
    return this.getDivisors(n).reduce((s, d) => s + d, 0);
  }

  sieve(limit: number): number[] {
    const cnt = new Array(limit + 1).fill(0);
    for (let i = 1; i <= limit; i++) {
      for (let j = i; j <= limit; j += i) {
        cnt[j]++;
      }
    }
    return cnt;
  }
}
