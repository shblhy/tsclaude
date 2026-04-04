// Autokey cipher: key = primed key + plaintext (Beaufort/Vigenere variant)
export class AutokeyCipher {
  private primer: string;

  constructor(key: string) {
    this.primer = key.toUpperCase().replace(/[^A-Z]/g, "");
  }

  encrypt(text: string): string {
    const t = text.toUpperCase().replace(/[^A-Z]/g, "");
    const keystream = (this.primer + t).split("").map(c => c.charCodeAt(0) - 65);
    return t.split("").map((ch, i) => {
      const p = ch.charCodeAt(0) - 65;
      return String.fromCharCode(((p + keystream[i]) % 26) + 65);
    }).join("");
  }

  decrypt(text: string): string {
    const t = text.toUpperCase().replace(/[^A-Z]/g, "");
    const keystream: number[] = this.primer.split("").map(c => c.charCodeAt(0) - 65);
    const result: string[] = [];
    for (let i = 0; i < t.length; i++) {
      const c = t.charCodeAt(i) - 65;
      const k = keystream[i];
      const p = (c - k + 26) % 26;
      result.push(String.fromCharCode(p + 65));
      keystream.push(p);
    }
    return result.join("");
  }
}
