/**
 * Burrows-Wheeler Transform (BWT)
 * - bwtEncode: 将字符串编码为BWT形式
 * - bwtDecode: 从BWT还原原始字符串
 */

export function bwtEncode(s: string): { encoded: string; index: number } {
  const n = s.length;
  // 构建所有旋转
  const rotations = Array.from({ length: n }, (_, i) => s.slice(i) + s.slice(0, i));
  rotations.sort();
  const index = rotations.indexOf(s);
  const encoded = rotations.map((r) => r[n - 1]).join("");
  return { encoded, index };
}

export function bwtDecode(encoded: string, index: number): string {
  const n = encoded.length;
  // 构建排名表：encoded[i] 是第几个该字符
  const rank = new Array(n).fill(0);
  const seen: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const c = encoded[i];
    rank[i] = seen[c] ?? 0;
    seen[c] = (seen[c] ?? 0) + 1;
  }
  // 计算 F 列中每个字符的起始偏移
  const sorted = encoded.split("").sort();
  const first: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const c = sorted[i];
    if (!(c in first)) first[c] = i;
  }
  // LF 映射：lf[i] = first[encoded[i]] + rank[i]
  const lf = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    lf[i] = first[encoded[i]] + rank[i];
  }
  // 从 index 开始恢复原始字符串（逆序读取）
  let row = index;
  const result: string[] = [];
  for (let i = 0; i < n; i++) {
    result.push(encoded[row]);
    row = lf[row];
  }
  return result.reverse().join("");
}
