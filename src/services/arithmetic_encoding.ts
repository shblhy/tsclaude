// Arithmetic Encoding: encodes a string as a single floating-point number in [0,1)
export interface ArithmeticModel {
  cumulative: Map<string, [number, number]>; // symbol -> [low, high) in [0,1)
}

function buildModel(text: string): ArithmeticModel {
  const freq = new Map<string, number>();
  for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);

  const total = text.length;
  const sorted = Array.from(freq.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  const cumulative = new Map<string, [number, number]>();
  let cumFreq = 0;
  for (const [ch, count] of sorted) {
    const low = cumFreq / total;
    cumFreq += count;
    const high = cumFreq / total;
    cumulative.set(ch, [low, high]);
  }
  return { cumulative };
}

export function arithmeticEncode(text: string): { value: number; model: ArithmeticModel } {
  const model = buildModel(text);
  let low = 0;
  let high = 1;

  for (const ch of text) {
    const range = high - low;
    const [cLow, cHigh] = model.cumulative.get(ch)!;
    high = low + range * cHigh;
    low = low + range * cLow;
  }

  return { value: (low + high) / 2, model };
}

export function arithmeticDecode(value: number, model: ArithmeticModel, length: number): string {
  let result = "";
  let low = 0;
  let high = 1;

  for (let i = 0; i < length; i++) {
    const range = high - low;
    const scaled = (value - low) / range;

    let found = "";
    for (const [ch, [cLow, cHigh]] of model.cumulative) {
      if (scaled >= cLow && scaled < cHigh) {
        found = ch;
        high = low + range * cHigh;
        low = low + range * cLow;
        break;
      }
    }
    if (!found) break;
    result += found;
  }

  return result;
}
