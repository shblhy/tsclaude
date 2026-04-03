export class RunLength {
  static encode(text: string): string {
    if (text.length === 0) return '';

    let encoded = '';
    let count = 1;
    let current = text[0];

    for (let i = 1; i < text.length; i++) {
      if (text[i] === current) {
        count++;
      } else {
        encoded += count + current;
        current = text[i];
        count = 1;
      }
    }

    encoded += count + current;
    return encoded;
  }

  static decode(encoded: string): string {
    if (encoded.length === 0) return '';

    let decoded = '';
    let i = 0;

    while (i < encoded.length) {
      let count = '';
      while (i < encoded.length && /\d/.test(encoded[i])) {
        count += encoded[i];
        i++;
      }

      if (i < encoded.length && count) {
        const char = encoded[i];
        decoded += char.repeat(parseInt(count));
        i++;
      }
    }

    return decoded;
  }
}
