/**
 * 第3层：服务层 - Claude API SSE 流事件解析器
 *
 * 功能：
 * 1. 解析 SSE 格式（event:/data:/空行 协议）
 * 2. 将 Claude API 事件类型映射为内部 StreamEvent
 * 3. 跨数据块的行缓冲（处理半帧）
 * 4. tool_use input_json_delta 的 JSON 片段累积
 * 5. 简单 EventEmitter 接口
 */

export type StreamEventType =
  | 'text_delta'
  | 'thinking_delta'
  | 'tool_use_start'
  | 'tool_use_input_delta'
  | 'tool_use_complete'
  | 'message_start'
  | 'message_delta'
  | 'message_stop'
  | 'stream_done'
  | 'error';

export interface TextDeltaEvent {
  type: 'text_delta';
  index: number;
  text: string;
}

export interface ThinkingDeltaEvent {
  type: 'thinking_delta';
  index: number;
  thinking: string;
}

export interface ToolUseStartEvent {
  type: 'tool_use_start';
  index: number;
  id: string;
  name: string;
}

export interface ToolUseInputDeltaEvent {
  type: 'tool_use_input_delta';
  index: number;
  partialJson: string;
}

export interface ToolUseCompleteEvent {
  type: 'tool_use_complete';
  index: number;
  id: string;
  name: string;
  input: unknown;
}

export interface MessageStartEvent {
  type: 'message_start';
  id: string;
  model: string;
  inputTokens: number;
}

export interface MessageDeltaEvent {
  type: 'message_delta';
  stopReason: string | null;
  outputTokens: number;
}

export interface MessageStopEvent {
  type: 'message_stop';
}

export interface StreamDoneEvent {
  type: 'stream_done';
}

export interface StreamErrorEvent {
  type: 'error';
  message: string;
}

export type StreamEvent =
  | TextDeltaEvent
  | ThinkingDeltaEvent
  | ToolUseStartEvent
  | ToolUseInputDeltaEvent
  | ToolUseCompleteEvent
  | MessageStartEvent
  | MessageDeltaEvent
  | MessageStopEvent
  | StreamDoneEvent
  | StreamErrorEvent;

// ──────────────────────────────────────────────────────────
// SSE line parsing
// ──────────────────────────────────────────────────────────

export interface SSEEvent {
  event?: string;
  data?: string;
}

export interface SSELineResult {
  field: string;
  value: string;
}

/**
 * 解析单行 SSE 行，返回 field/value 或 null（注释/空行）
 */
export function parseSSELine(line: string): SSELineResult | null {
  if (line.startsWith(':') || line === '') return null;
  const colonIdx = line.indexOf(':');
  if (colonIdx === -1) return { field: line, value: '' };
  const field = line.slice(0, colonIdx);
  const value = line.slice(colonIdx + 1).replace(/^ /, ''); // 去掉首个空格
  return { field, value };
}

// ──────────────────────────────────────────────────────────
// StreamEventParser
// ──────────────────────────────────────────────────────────

interface ToolUseBlock {
  id: string;
  name: string;
  inputChunks: string[];
}

type EventHandler = (event: StreamEvent) => void;

export class StreamEventParser {
  private _buffer = '';
  private _currentEvent: Partial<SSEEvent> = {};
  private _handlers: EventHandler[] = [];

  /** tool_use blocks keyed by content_block index */
  private _toolBlocks = new Map<number, ToolUseBlock>();

  on(_: 'event', handler: EventHandler): void {
    this._handlers.push(handler);
  }

  /**
   * 喂入 SSE 文本块（可能是不完整的帧）
   */
  feed(chunk: string): void {
    this._buffer += chunk;
    this._processBuffer();
  }

  // ── private ──────────────────────────────────────────

  private _processBuffer(): void {
    // SSE 消息以 \n\n 分隔
    const messages = this._buffer.split('\n\n');
    // 最后一个可能是不完整帧，保留在 buffer
    this._buffer = messages.pop() ?? '';

    for (const msg of messages) {
      if (msg.trim() === '') continue;
      this._processMessage(msg);
    }
  }

  private _processMessage(msg: string): void {
    const lines = msg.split('\n');
    const sseEvent: Partial<SSEEvent> = {};

    for (const line of lines) {
      const parsed = parseSSELine(line);
      if (!parsed) continue;
      if (parsed.field === 'event') sseEvent.event = parsed.value;
      else if (parsed.field === 'data') sseEvent.data = parsed.value;
    }

    if (sseEvent.data === '[DONE]') {
      this._emit({ type: 'stream_done' });
      return;
    }

    if (!sseEvent.data) return;

    let payload: any;
    try {
      payload = JSON.parse(sseEvent.data);
    } catch {
      return; // 忽略无效 JSON
    }

    this._handlePayload(payload);
  }

  private _handlePayload(payload: any): void {
    const type: string = payload?.type ?? '';

    switch (type) {
      case 'message_start':
        this._emit({
          type: 'message_start',
          id: payload.message?.id ?? '',
          model: payload.message?.model ?? '',
          inputTokens: payload.message?.usage?.input_tokens ?? 0,
        });
        break;

      case 'message_delta':
        this._emit({
          type: 'message_delta',
          stopReason: payload.delta?.stop_reason ?? null,
          outputTokens: payload.usage?.output_tokens ?? 0,
        });
        break;

      case 'message_stop':
        this._emit({ type: 'message_stop' });
        break;

      case 'content_block_start': {
        const block = payload.content_block;
        const index: number = payload.index ?? 0;
        if (block?.type === 'tool_use') {
          this._toolBlocks.set(index, { id: block.id, name: block.name, inputChunks: [] });
          this._emit({ type: 'tool_use_start', index, id: block.id, name: block.name });
        }
        break;
      }

      case 'content_block_delta': {
        const delta = payload.delta;
        const index: number = payload.index ?? 0;

        if (delta?.type === 'text_delta') {
          this._emit({ type: 'text_delta', index, text: delta.text ?? '' });
        } else if (delta?.type === 'thinking_delta') {
          this._emit({ type: 'thinking_delta', index, thinking: delta.thinking ?? '' });
        } else if (delta?.type === 'input_json_delta') {
          const chunk: string = delta.partial_json ?? '';
          const block = this._toolBlocks.get(index);
          if (block) block.inputChunks.push(chunk);
          this._emit({ type: 'tool_use_input_delta', index, partialJson: chunk });
        }
        break;
      }

      case 'content_block_stop': {
        const index: number = payload.index ?? 0;
        const block = this._toolBlocks.get(index);
        if (block) {
          let input: unknown = {};
          try {
            input = JSON.parse(block.inputChunks.join(''));
          } catch { /* malformed JSON from API */ }
          this._emit({ type: 'tool_use_complete', index, id: block.id, name: block.name, input });
          this._toolBlocks.delete(index);
        }
        break;
      }

      case 'error':
        this._emit({ type: 'error', message: payload.error?.message ?? 'unknown error' });
        break;
    }
  }

  private _emit(event: StreamEvent): void {
    for (const h of this._handlers) h(event);
  }
}
