// Advanced Run-Length Encoding: string and byte variants with count-value pairs

export interface Run<T> { val: T; count: number; }

export function rleEncode(s: string): Run<string>[] {
  if (s.length === 0) return [];
  const runs: Run<string>[] = [];
  let cur = s[0], count = 1;
  for (let i = 1; i < s.length; i++) {
    if (s[i] === cur) { count++; }
    else { runs.push({ val: cur, count }); cur = s[i]; count = 1; }
  }
  runs.push({ val: cur, count });
  return runs;
}

export function rleDecode(runs: Run<string>[]): string {
  return runs.map(r => r.val.repeat(r.count)).join("");
}

/** Byte RLE: [count, byte, count, byte, ...] (count in [1,255]) */
export function rleEncodeBytes(data: Uint8Array): Uint8Array {
  if (data.length === 0) return new Uint8Array(0);
  const out: number[] = [];
  let i = 0;
  while (i < data.length) {
    let count = 1;
    while (i + count < data.length && data[i + count] === data[i] && count < 255) count++;
    out.push(count, data[i]);
    i += count;
  }
  return new Uint8Array(out);
}

export function rleDecodeBytes(encoded: Uint8Array): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < encoded.length; i += 2) {
    const count = encoded[i], val = encoded[i + 1];
    for (let j = 0; j < count; j++) out.push(val);
  }
  return new Uint8Array(out);
}
