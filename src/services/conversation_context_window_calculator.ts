type ContentBlock = { type: string; content?: string; text?: string };
type Message = { role: string; content: string | ContentBlock[] };

/** Estimates context window usage for a conversation using a simple
 *  character-based heuristic (~4 chars per token). */
export class ConversationContextWindowCalculator {
  private readonly _windowSize: number;

  constructor(windowSize: number) {
    this._windowSize = windowSize;
  }

  get windowSize(): number {
    return this._windowSize;
  }

  /** Estimate tokens for a list of messages. */
  calculate(messages: Message[]): number {
    let total = 0;
    for (const msg of messages) {
      total += this._estimateMessage(msg);
    }
    return total;
  }

  /** Estimate tokens including a system prompt. */
  calculateWithSystem(messages: Message[], systemPrompt: string): number {
    return this.calculate(messages) + this._charsToTokens(systemPrompt.length);
  }

  /** Percentage of the context window used (0–100). */
  usagePercent(messages: Message[]): number {
    const used = this.calculate(messages);
    return Math.min(100, Math.round((used / this._windowSize) * 100));
  }

  /** True when usagePercent >= thresholdPct. */
  isNearLimit(messages: Message[], thresholdPct: number): boolean {
    return this.usagePercent(messages) >= thresholdPct;
  }

  /** How many tokens remain in the window. */
  remainingTokens(messages: Message[]): number {
    return Math.max(0, this._windowSize - this.calculate(messages));
  }

  private _estimateMessage(msg: Message): number {
    // 4 overhead tokens per message (role marker, boundaries)
    let chars = 0;
    if (typeof msg.content === "string") {
      chars = msg.content.length;
    } else {
      for (const block of msg.content) {
        if (block.text) chars += block.text.length;
        if (block.content) chars += block.content.length;
      }
    }
    return 4 + this._charsToTokens(chars);
  }

  private _charsToTokens(chars: number): number {
    return Math.ceil(chars / 4);
  }
}
