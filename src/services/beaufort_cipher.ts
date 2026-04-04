// Beaufort cipher: C = (K - P + 26) % 26
// It is reciprocal: applying the same operation decrypts
export class BeaufortCipher {
  private key: string;

  constructor(key: string) {
    this.key = key.toUpperCase().replace(/[^A-Z]/g, "");
    if (this.key.length === 0) throw new Error("Key must contain letters");
  }

  private transform(text: string): string {
    const t = text.toUpperCase().replace(/[^A-Z]/g, "");
    return t.split("").map((ch, i) => {
      const p = ch.charCodeAt(0) - 65;
      const k = this.key.charCodeAt(i % this.key.length) - 65;
      return String.fromCharCode(((k - p + 26) % 26) + 65);
    }).join("");
  }

  encrypt(text: string): string {
    return this.transform(text);
  }

  decrypt(text: string): string {
    return this.transform(text);
  }
}
