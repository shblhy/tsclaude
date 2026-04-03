import { randomBytes } from "node:crypto";

export interface ToolUseBlock {
  type: "tool_use";
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ToolResultBlock {
  type: "tool_result";
  tool_use_id: string;
  content: string | Array<{ type: string; text: string }>;
  is_error?: boolean;
}

function generateId(): string {
  return `toolu_${randomBytes(8).toString("hex")}`;
}

export class ToolUseBlockBuilder {
  build(name: string, id: string | undefined, input: Record<string, unknown>): ToolUseBlock {
    return {
      type: "tool_use",
      id: id ?? generateId(),
      name,
      input,
    };
  }

  buildResult(toolUseId: string, content: string): ToolResultBlock {
    return { type: "tool_result", tool_use_id: toolUseId, content };
  }

  buildErrorResult(toolUseId: string, message: string): ToolResultBlock {
    return { type: "tool_result", tool_use_id: toolUseId, content: message, is_error: true };
  }

  buildResultWithContent(
    toolUseId: string,
    content: Array<{ type: string; text: string }>
  ): ToolResultBlock {
    return { type: "tool_result", tool_use_id: toolUseId, content };
  }

  fromPair(
    name: string,
    input: Record<string, unknown>,
    resultContent: string
  ): { use: ToolUseBlock; result: ToolResultBlock } {
    const use = this.build(name, undefined, input);
    const result = this.buildResult(use.id, resultContent);
    return { use, result };
  }

  isValidToolUse(block: Record<string, unknown>): boolean {
    return (
      block.type === "tool_use" &&
      typeof block.id === "string" &&
      typeof block.name === "string" &&
      block.input !== undefined
    );
  }
}
