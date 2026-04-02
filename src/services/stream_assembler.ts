/**
 * 流式响应组装器
 *
 * 将 SSE 增量 chunks 组装为结构化的最终响应。
 * 支持：
 * - 文本 delta 拼接
 * - 工具调用输入分片组装
 * - stop_reason 记录
 * - token 用量汇总
 * - peek() 中间状态快照
 * - reset() 复用实例
 */

/** 流式 chunk 类型 */
export type StreamChunk =
  | { type: 'text'; text: string }
  | { type: 'tool_use_start'; toolName: string; toolUseId: string }
  | { type: 'tool_input_delta'; toolUseId: string; delta: string }
  | { type: 'tool_use_end'; toolUseId: string }
  | { type: 'stop'; stopReason: string }
  | { type: 'usage'; inputTokens: number; outputTokens: number };

/** 组装后的工具调用 */
export interface AssembledToolCall {
  /** 工具名 */
  toolName: string;
  /** 工具调用 ID */
  toolUseId: string;
  /** 原始 JSON 输入字符串 */
  rawInput: string;
}

/** token 用量 */
export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

/** 组装结果 */
export interface AssembledResponse {
  /** 拼接后的文本 */
  text: string;
  /** 工具调用列表（按顺序） */
  toolCalls: AssembledToolCall[];
  /** 停止原因 */
  stopReason: string | undefined;
  /** token 用量 */
  usage: TokenUsage;
  /** 是否已调用 finish() */
  done: boolean;
}

/** 内部飞行中工具调用状态 */
interface InFlightTool {
  toolName: string;
  toolUseId: string;
  inputBuffer: string[];
}

/**
 * 流式响应组装器
 *
 * @example
 * const asm = new StreamAssembler();
 * for await (const chunk of sseStream) {
 *   asm.push(chunk);
 * }
 * const response = asm.finish();
 */
export class StreamAssembler {
  private textParts: string[] = [];
  private toolCalls: AssembledToolCall[] = [];
  private inFlightTools = new Map<string, InFlightTool>();
  private stopReason: string | undefined = undefined;
  private usage: TokenUsage = { inputTokens: 0, outputTokens: 0 };
  private finished = false;

  /**
   * 推入一个流式 chunk
   */
  push(chunk: StreamChunk): void {
    switch (chunk.type) {
      case 'text':
        this.textParts.push(chunk.text);
        break;

      case 'tool_use_start':
        this.inFlightTools.set(chunk.toolUseId, {
          toolName: chunk.toolName,
          toolUseId: chunk.toolUseId,
          inputBuffer: [],
        });
        break;

      case 'tool_input_delta': {
        const tool = this.inFlightTools.get(chunk.toolUseId);
        if (tool) {
          tool.inputBuffer.push(chunk.delta);
        }
        break;
      }

      case 'tool_use_end': {
        const tool = this.inFlightTools.get(chunk.toolUseId);
        if (tool) {
          this.toolCalls.push({
            toolName: tool.toolName,
            toolUseId: tool.toolUseId,
            rawInput: tool.inputBuffer.join(''),
          });
          this.inFlightTools.delete(chunk.toolUseId);
        }
        break;
      }

      case 'stop':
        this.stopReason = chunk.stopReason;
        break;

      case 'usage':
        this.usage.inputTokens += chunk.inputTokens;
        this.usage.outputTokens += chunk.outputTokens;
        break;
    }
  }

  /**
   * 完成组装，返回最终结果（标记 done=true）
   */
  finish(): AssembledResponse {
    this.finished = true;
    return this._snapshot(true);
  }

  /**
   * 快照当前状态（不标记完成）
   */
  peek(): AssembledResponse {
    return this._snapshot(false);
  }

  /**
   * 重置，可复用实例处理下一轮流式响应
   */
  reset(): void {
    this.textParts = [];
    this.toolCalls = [];
    this.inFlightTools.clear();
    this.stopReason = undefined;
    this.usage = { inputTokens: 0, outputTokens: 0 };
    this.finished = false;
  }

  private _snapshot(done: boolean): AssembledResponse {
    return {
      text: this.textParts.join(''),
      toolCalls: [...this.toolCalls],
      stopReason: this.stopReason,
      usage: { ...this.usage },
      done,
    };
  }
}
