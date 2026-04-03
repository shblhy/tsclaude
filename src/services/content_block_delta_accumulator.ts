export type BlockType = "text" | "thinking" | "tool_use";

export interface TextDelta {
  type: "text_delta";
  text: string;
}

export interface ThinkingDelta {
  type: "thinking_delta";
  thinking: string;
}

export interface InputJsonDelta {
  type: "input_json_delta";
  partial_json: string;
}

export type ContentDelta = TextDelta | ThinkingDelta | InputJsonDelta;

export interface AccumulatedTextBlock {
  type: "text";
  text: string;
  complete: boolean;
}

export interface AccumulatedThinkingBlock {
  type: "thinking";
  thinking: string;
  complete: boolean;
}

export interface AccumulatedToolUseBlock {
  type: "tool_use";
  id: string;
  name: string;
  inputJson: string;
  complete: boolean;
}

export type AccumulatedBlock =
  | AccumulatedTextBlock
  | AccumulatedThinkingBlock
  | AccumulatedToolUseBlock;

export class ContentBlockDeltaAccumulator {
  private blocks = new Map<number, AccumulatedBlock>();
  private _deltaCount = 0;

  get deltaCount(): number {
    return this._deltaCount;
  }

  startBlock(
    index: number,
    type: BlockType,
    meta?: { id?: string; name?: string }
  ): void {
    if (type === "text") {
      this.blocks.set(index, { type: "text", text: "", complete: false });
    } else if (type === "thinking") {
      this.blocks.set(index, { type: "thinking", thinking: "", complete: false });
    } else {
      this.blocks.set(index, {
        type: "tool_use",
        id: meta?.id ?? "",
        name: meta?.name ?? "",
        inputJson: "",
        complete: false,
      });
    }
  }

  applyDelta(index: number, delta: ContentDelta): void {
    const block = this.blocks.get(index);
    if (!block) {
      throw new Error(`Unknown block index: ${index}`);
    }
    this._deltaCount++;

    if (delta.type === "text_delta" && block.type === "text") {
      block.text += delta.text;
    } else if (delta.type === "thinking_delta" && block.type === "thinking") {
      block.thinking += delta.thinking;
    } else if (delta.type === "input_json_delta" && block.type === "tool_use") {
      block.inputJson += delta.partial_json;
    }
  }

  stopBlock(index: number): void {
    const block = this.blocks.get(index);
    if (block) {
      block.complete = true;
    }
  }

  isComplete(index: number): boolean {
    return this.blocks.get(index)?.complete ?? false;
  }

  getBlock(index: number): AccumulatedBlock | undefined {
    return this.blocks.get(index);
  }

  getAllBlocks(): AccumulatedBlock[] {
    return Array.from(this.blocks.values());
  }

  getCompleteBlocks(): AccumulatedBlock[] {
    return Array.from(this.blocks.values()).filter((b) => b.complete);
  }

  reset(): void {
    this.blocks.clear();
    this._deltaCount = 0;
  }
}
