// Delta encoding: store differences between consecutive values for compression

export function deltaEncode(data: number[]): number[] {
  if (data.length === 0) return [];
  const result = [data[0]];
  for (let i = 1; i < data.length; i++) result.push(data[i] - data[i-1]);
  return result;
}

export function deltaDecode(deltas: number[]): number[] {
  if (deltas.length === 0) return [];
  const result = [deltas[0]];
  for (let i = 1; i < deltas.length; i++) result.push(result[i-1] + deltas[i]);
  return result;
}

/** VarInt-encoded delta: encode delta as variable-length bytes */
function encodeVarInt(n: number): number[] {
  // Zigzag encode to handle negatives
  const zz = n >= 0 ? n * 2 : -n * 2 - 1;
  const bytes: number[] = [];
  let v = zz;
  while (v >= 0x80) {
    bytes.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  bytes.push(v & 0x7f);
  return bytes;
}

function decodeVarInt(bytes: number[], offset: number): [number, number] {
  let result = 0, shift = 0, pos = offset;
  while (pos < bytes.length) {
    const b = bytes[pos++];
    result |= (b & 0x7f) << shift;
    shift += 7;
    if (!(b & 0x80)) break;
  }
  // Zigzag decode
  const v = (result & 1) ? -(result >> 1) - 1 : result >> 1;
  return [v, pos];
}

export function deltaEncodeVarInt(data: number[]): number[] {
  const deltas = deltaEncode(data);
  return deltas.flatMap(encodeVarInt);
}

export function deltaDecodeVarInt(bytes: number[]): number[] {
  const deltas: number[] = [];
  let pos = 0;
  while (pos < bytes.length) {
    const [v, next] = decodeVarInt(bytes, pos);
    deltas.push(v);
    pos = next;
  }
  return deltaDecode(deltas);
}
