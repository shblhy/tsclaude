export class RailFenceCipher {
  constructor(private rails: number) {}

  private getPattern(length: number): number[] {
    if (this.rails === 1) return Array(length).fill(0);
    const pattern: number[] = [];
    let rail = 0;
    let dir = 1;
    for (let i = 0; i < length; i++) {
      pattern.push(rail);
      if (rail === this.rails - 1) dir = -1;
      else if (rail === 0) dir = 1;
      rail += dir;
    }
    return pattern;
  }

  encrypt(text: string): string {
    const pattern = this.getPattern(text.length);
    const fence: string[][] = Array.from({ length: this.rails }, () => []);
    for (let i = 0; i < text.length; i++) {
      fence[pattern[i]].push(text[i]);
    }
    return fence.map(r => r.join("")).join("");
  }

  decrypt(text: string): string {
    const pattern = this.getPattern(text.length);
    const counts = Array(this.rails).fill(0);
    pattern.forEach(r => counts[r]++);
    const rails: string[] = [];
    let idx = 0;
    for (let r = 0; r < this.rails; r++) {
      rails.push(text.slice(idx, idx + counts[r]));
      idx += counts[r];
    }
    const positions = Array(this.rails).fill(0);
    let result = "";
    for (let i = 0; i < text.length; i++) {
      const r = pattern[i];
      result += rails[r][positions[r]++];
    }
    return result;
  }
}
