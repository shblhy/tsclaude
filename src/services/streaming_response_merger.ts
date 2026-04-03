/**
 * StreamingResponseMerger - 流式响应合并器
 *
 * 对应 Claude Code 的 stream_assembler.ts：
 * 将 SSE 流式 delta 事件逐步合并为完整的内容块列表。
 *
 * 支持的事件类型：
 * - text_delta: 追加到当前 text 块（或新建）
 * - thinking_delta: 追加到当前 thinking 块（或新建）
 * - tool_use_start: 新建 tool_use 块
 * - tool_use_delta: 追加到当前 tool_use 块
 */

export type BlockType = 'text' | 'thinking' | 'tool_use';

export interface ContentBlock {
  type: BlockType;
  content: string;
  /** 仅 tool_use 类型有效 */
  name?: string;
  /** 仅 tool_use 类型有效 */
  id?: string;
}

export type StreamDelta =
  | { type: 'text_delta'; text: string }
  | { type: 'thinking_delta'; thinking: string }
  | { type: 'tool_use_start'; name: string; id: string }
  | { type: 'tool_use_delta'; partial_json: string };

export class StreamingResponseMerger {
  private blocks: ContentBlock[] = [];

  /** 处理一个流式 delta 事件 */
  push(delta: StreamDelta): void {
    switch (delta.type) {
      case 'text_delta': {
        const last = this.blocks[this.blocks.length - 1];
        if (last?.type === 'text') {
          last.content += delta.text;
        } else {
          this.blocks.push({ type: 'text', content: delta.text });
        }
        break;
      }
      case 'thinking_delta': {
        const last = this.blocks[this.blocks.length - 1];
        if (last?.type === 'thinking') {
          last.content += delta.thinking;
        } else {
          this.blocks.push({ type: 'thinking', content: delta.thinking });
        }
        break;
      }
      case 'tool_use_start': {
        this.blocks.push({ type: 'tool_use', content: '', name: delta.name, id: delta.id });
        break;
      }
      case 'tool_use_delta': {
        const last = this.blocks[this.blocks.length - 1];
        if (last?.type === 'tool_use') {
          last.content += delta.partial_json;
        }
        break;
      }
    }
  }

  /** 获取当前合并后的块列表（只读副本） */
  getBlocks(): ContentBlock[] {
    return this.blocks.map(b => ({ ...b }));
  }

  /** 重置所有状态 */
  reset(): void {
    this.blocks = [];
  }

  /** 所有 text 块合并后的总字符数 */
  get totalTextLength(): number {
    return this.blocks
      .filter(b => b.type === 'text')
      .reduce((sum, b) => sum + b.content.length, 0);
  }

  /** 是否包含 tool_use 块 */
  get hasToolUse(): boolean {
    return this.blocks.some(b => b.type === 'tool_use');
  }
}
