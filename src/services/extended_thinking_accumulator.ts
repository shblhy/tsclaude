export interface ExtendedThinkingAccumulatorOptions {
  budgetTokens?: number;
}

export interface ThinkingBlock {
  type: "thinking";
  thinking: string;
}

export class ExtendedThinkingAccumulator {
  private readonly _budgetTokens: number;
  private _blocks: Map<number, string> = new Map();

  constructor(opts: ExtendedThinkingAccumulatorOptions = {}) {
    this._budgetTokens = opts.budgetTokens ?? -1;
  }

  get isEnabled(): boolean {
    return this._budgetTokens !== 0;
  }

  addDelta(blockIndex: number, text: string): void {
    this._blocks.set(blockIndex, (this._blocks.get(blockIndex) ?? "") + text);
  }

  getThinking(blockIndex: number): string {
    return this._blocks.get(blockIndex) ?? "";
  }

  get blockCount(): number {
    return this._blocks.size;
  }

  get totalChars(): number {
    let total = 0;
    for (const v of this._blocks.values()) total += v.length;
    return total;
  }

  get allThinking(): string {
    return Array.from(this._blocks.values()).join("\n");
  }

  toBlocks(): ThinkingBlock[] {
    return Array.from(this._blocks.entries())
      .sort(([a], [b]) => a - b)
      .map(([, thinking]) => ({ type: "thinking" as const, thinking }));
  }

  clear(): void {
    this._blocks.clear();
  }
}
