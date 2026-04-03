export type ContentBlock = Record<string, unknown>;

export function isTextBlock(block: ContentBlock): block is { type: "text"; text: string } {
  return block.type === "text";
}

export function isToolUseBlock(
  block: ContentBlock
): block is { type: "tool_use"; id: string; name: string; input: Record<string, unknown> } {
  return block.type === "tool_use";
}

export function isToolResultBlock(
  block: ContentBlock
): block is { type: "tool_result"; tool_use_id: string; content: unknown } {
  return block.type === "tool_result";
}

export function isImageBlock(block: ContentBlock): block is { type: "image"; source: unknown } {
  return block.type === "image";
}

export function isThinkingBlock(
  block: ContentBlock
): block is { type: "thinking"; thinking: string } {
  return block.type === "thinking";
}

const KNOWN_TYPES = new Set(["text", "tool_use", "tool_result", "image", "thinking"]);

export class ContentBlockTypeGuard {
  isText(block: ContentBlock): boolean {
    return isTextBlock(block);
  }

  isToolUse(block: ContentBlock): boolean {
    return isToolUseBlock(block);
  }

  isToolResult(block: ContentBlock): boolean {
    return isToolResultBlock(block);
  }

  isImage(block: ContentBlock): boolean {
    return isImageBlock(block);
  }

  isThinking(block: ContentBlock): boolean {
    return isThinkingBlock(block);
  }

  classifyBlock(block: ContentBlock): string {
    const t = block.type as string;
    return KNOWN_TYPES.has(t) ? t : "unknown";
  }

  filterByType<T extends ContentBlock>(blocks: T[], type: string): T[] {
    return blocks.filter((b) => b.type === type);
  }

  hasType(blocks: ContentBlock[], type: string): boolean {
    return blocks.some((b) => b.type === type);
  }
}
