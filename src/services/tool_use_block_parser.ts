export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ParsedToolUse {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export class ToolUseBlockParser {
  private activeBlock: { id: string; name: string } | null = null;
  private inputBuffer = '';

  parse(block: ToolUseBlock): ParsedToolUse {
    if (!block.id) throw new Error('tool_use block missing id');
    if (!block.name) throw new Error('tool_use block missing name');
    return { id: block.id, name: block.name, input: block.input };
  }

  startBlock(block: ToolUseBlock): void {
    this.activeBlock = { id: block.id, name: block.name };
    this.inputBuffer = '';
  }

  appendInputDelta(chunk: string): void {
    this.inputBuffer += chunk;
  }

  finalize(): ParsedToolUse | null {
    if (!this.activeBlock) return null;
    const { id, name } = this.activeBlock;
    let input: Record<string, unknown>;
    try {
      input = JSON.parse(this.inputBuffer) as Record<string, unknown>;
    } catch (e) {
      this.activeBlock = null;
      this.inputBuffer = '';
      throw new Error(`Invalid JSON in tool_use input: ${(e as Error).message}`);
    }
    this.activeBlock = null;
    this.inputBuffer = '';
    return { id, name, input };
  }

  hasActiveBlock(): boolean {
    return this.activeBlock !== null;
  }
}
