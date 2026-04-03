export interface TextContentBlock {
  type: "text";
  text: string;
}

export interface ThinkingContentBlock {
  type: "thinking";
  thinking: string;
}

export interface ToolUseContentBlock {
  type: "tool_use";
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export type ContentBlock =
  | TextContentBlock
  | ThinkingContentBlock
  | ToolUseContentBlock;

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface AssembledResponse {
  content: ContentBlock[];
  stopReason?: string;
  usage: TokenUsage;
}

export class ResponseBlockAssembler {
  private blocks: ContentBlock[] = [];
  private _stopReason?: string;
  private _usage: TokenUsage = { inputTokens: 0, outputTokens: 0 };

  get blockCount(): number {
    return this.blocks.length;
  }

  get hasToolUse(): boolean {
    return this.blocks.some((b) => b.type === "tool_use");
  }

  addTextBlock(text: string): void {
    this.blocks.push({ type: "text", text });
  }

  addThinkingBlock(thinking: string): void {
    this.blocks.push({ type: "thinking", thinking });
  }

  addToolUseBlock(
    id: string,
    name: string,
    input: Record<string, unknown>
  ): void {
    this.blocks.push({ type: "tool_use", id, name, input });
  }

  setStopReason(reason: string): void {
    this._stopReason = reason;
  }

  setUsage(usage: TokenUsage): void {
    this._usage = { ...usage };
  }

  assemble(): AssembledResponse {
    return {
      content: [...this.blocks],
      stopReason: this._stopReason,
      usage: { ...this._usage },
    };
  }

  reset(): void {
    this.blocks = [];
    this._stopReason = undefined;
    this._usage = { inputTokens: 0, outputTokens: 0 };
  }
}
