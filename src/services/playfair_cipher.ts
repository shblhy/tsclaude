export class PlayfairCipher {
  private square: string[][];

  constructor(key: string) {
    this.square = this.buildSquare(key);
  }

  private buildSquare(key: string): string[][] {
    const seen = new Set<string>();
    const order: string[] = [];
    const normalized = (key + "ABCDEFGHIKLMNOPQRSTUVWXYZ")
      .toUpperCase()
      .replace(/J/g, "I")
      .replace(/[^A-Z]/g, "");
    for (const ch of normalized) {
      if (!seen.has(ch)) {
        seen.add(ch);
        order.push(ch);
      }
    }
    const sq: string[][] = [];
    for (let i = 0; i < 5; i++) {
      sq.push(order.slice(i * 5, i * 5 + 5));
    }
    return sq;
  }

  getKeySquare(): string[][] {
    return this.square;
  }

  private pos(ch: string): [number, number] {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (this.square[r][c] === ch) return [r, c];
      }
    }
    throw new Error(`Char not found: ${ch}`);
  }

  private prepareText(text: string): string[] {
    const t = text.toUpperCase().replace(/J/g, "I").replace(/[^A-Z]/g, "");
    const digraphs: string[] = [];
    let i = 0;
    while (i < t.length) {
      const a = t[i];
      let b = t[i + 1] || "X";
      if (a === b) {
        b = "X";
        i++;
      } else {
        i += 2;
      }
      digraphs.push(a + b);
    }
    return digraphs;
  }

  encrypt(text: string): string {
    const digraphs = this.prepareText(text);
    return digraphs.map(dg => {
      const [r1, c1] = this.pos(dg[0]);
      const [r2, c2] = this.pos(dg[1]);
      if (r1 === r2) {
        return this.square[r1][(c1 + 1) % 5] + this.square[r2][(c2 + 1) % 5];
      } else if (c1 === c2) {
        return this.square[(r1 + 1) % 5][c1] + this.square[(r2 + 1) % 5][c2];
      } else {
        return this.square[r1][c2] + this.square[r2][c1];
      }
    }).join("");
  }

  decrypt(text: string): string {
    const t = text.toUpperCase().replace(/J/g, "I").replace(/[^A-Z]/g, "");
    let result = "";
    for (let i = 0; i < t.length; i += 2) {
      const [r1, c1] = this.pos(t[i]);
      const [r2, c2] = this.pos(t[i + 1]);
      if (r1 === r2) {
        result += this.square[r1][(c1 + 4) % 5] + this.square[r2][(c2 + 4) % 5];
      } else if (c1 === c2) {
        result += this.square[(r1 + 4) % 5][c1] + this.square[(r2 + 4) % 5][c2];
      } else {
        result += this.square[r1][c2] + this.square[r2][c1];
      }
    }
    return result;
  }
}
