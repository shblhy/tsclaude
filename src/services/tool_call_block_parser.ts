export interface ParsedToolCall {
  id: string;
  name: string;
  input: Record<string, unknown> | null;
  parseError?: string;
}

export class ToolCallBlockParser {
  private _parseCount = 0;
  private _errorCount = 0;

  get parseCount(): number {
    return this._parseCount;
  }

  get errorCount(): number {
    return this._errorCount;
  }

  parseAnthropicBlock(block: {
    type: string;
    id: string;
    name: string;
    input?: Record<string, unknown>;
  }): ParsedToolCall {
    this._parseCount++;
    return {
      id: block.id,
      name: block.name,
      input: block.input ?? {},
    };
  }

  parseOpenAICall(call: {
    id: string;
    type: string;
    function: { name: string; arguments: string };
  }): ParsedToolCall {
    let input: Record<string, unknown> | null = null;
    let parseError: string | undefined;
    try {
      input = JSON.parse(call.function.arguments);
    } catch (e) {
      parseError = String(e);
      this._errorCount++;
    }
    if (!parseError) this._parseCount++;
    return { id: call.id, name: call.function.name, input, parseError };
  }

  extractFromContent(
    content: Array<{ type: string; [key: string]: unknown }>
  ): ParsedToolCall[] {
    const results: ParsedToolCall[] = [];
    for (const block of content) {
      if (block.type === "tool_use") {
        results.push(
          this.parseAnthropicBlock(block as {
            type: string;
            id: string;
            name: string;
            input?: Record<string, unknown>;
          })
        );
      }
    }
    return results;
  }

  extractFromOpenAICalls(
    calls: Array<{
      id: string;
      type: string;
      function: { name: string; arguments: string };
    }>
  ): ParsedToolCall[] {
    return calls.map((c) => this.parseOpenAICall(c));
  }

  normalizeInput(input: string | Record<string, unknown>): Record<string, unknown> {
    if (typeof input === "string") {
      return JSON.parse(input) as Record<string, unknown>;
    }
    return input;
  }
}
