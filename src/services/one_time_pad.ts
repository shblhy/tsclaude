export class OneTimePad {
  generateKey(length: number): string {
    let key = "";
    for (let i = 0; i < length; i++) {
      key += String.fromCharCode(65 + Math.floor(Math.random() * 26));
    }
    return key;
  }

  encrypt(plaintext: string, key: string): string {
    const text = plaintext.toUpperCase().replace(/[^A-Z]/g, "");
    if (key.length !== text.length) {
      throw new Error(`key length (${key.length}) must match message length (${text.length})`);
    }
    let result = "";
    for (let i = 0; i < text.length; i++) {
      const p = text.charCodeAt(i) - 65;
      const k = key.toUpperCase().charCodeAt(i) - 65;
      result += String.fromCharCode(((p + k) % 26) + 65);
    }
    return result;
  }

  decrypt(ciphertext: string, key: string): string {
    const text = ciphertext.toUpperCase().replace(/[^A-Z]/g, "");
    if (key.length !== text.length) {
      throw new Error(`key length (${key.length}) must match message length (${text.length})`);
    }
    let result = "";
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i) - 65;
      const k = key.toUpperCase().charCodeAt(i) - 65;
      result += String.fromCharCode(((c - k + 26) % 26) + 65);
    }
    return result;
  }
}
