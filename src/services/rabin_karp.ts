export function rabinKarp(text: string, pattern: string): number[] {
  const n = text.length, m = pattern.length;
  if (m > n) return [];
  const result: number[] = [];
  const BASE = 256, MOD = 101;
  let ph = 0, th = 0, h = 1;
  for (let i = 0; i < m - 1; i++) h = (h * BASE) % MOD;
  for (let i = 0; i < m; i++) {
    ph = (BASE * ph + pattern.charCodeAt(i)) % MOD;
    th = (BASE * th + text.charCodeAt(i)) % MOD;
  }
  for (let i = 0; i <= n - m; i++) {
    if (ph === th && text.slice(i, i+m) === pattern) result.push(i);
    if (i < n - m) {
      th = (BASE * (th - text.charCodeAt(i) * h) + text.charCodeAt(i+m)) % MOD;
      if (th < 0) th += MOD;
    }
  }
  return result;
}
