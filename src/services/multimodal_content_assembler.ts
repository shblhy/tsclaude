/**
 * 第3层：服务层 - 多模态内容组装器
 *
 * 对应 Claude Code 的多模态消息内容构建
 * 构建包含 text/image/tool_result 混合的 content 数组
 */

export type MediaType = 'image/png' | 'image/jpeg' | 'image/gif' | 'image/webp';

export interface TextBlock {
  type: 'text';
  text: string;
}

export interface ImageBlock {
  type: 'image';
  source:
    | { type: 'base64'; media_type: MediaType; data: string }
    | { type: 'url'; url: string };
}

export interface ToolResultBlock {
  type: 'tool_result';
  tool_use_id: string;
  content: string;
}

export type ContentBlock = TextBlock | ImageBlock | ToolResultBlock;

export class MultimodalContentAssembler {
  private _blocks: ContentBlock[] = [];

  get blockCount(): number {
    return this._blocks.length;
  }

  get hasImages(): boolean {
    return this._blocks.some(b => b.type === 'image');
  }

  get imageCount(): number {
    return this._blocks.filter(b => b.type === 'image').length;
  }

  get textContent(): string {
    return this._blocks
      .filter((b): b is TextBlock => b.type === 'text')
      .map(b => b.text)
      .join('');
  }

  addText(text: string): this {
    this._blocks.push({ type: 'text', text });
    return this;
  }

  addImage(data: string, mediaType: MediaType): this {
    this._blocks.push({
      type: 'image',
      source: { type: 'base64', media_type: mediaType, data },
    });
    return this;
  }

  addImageUrl(url: string): this {
    this._blocks.push({
      type: 'image',
      source: { type: 'url', url },
    });
    return this;
  }

  addToolResult(toolUseId: string, content: string): this {
    this._blocks.push({
      type: 'tool_result',
      tool_use_id: toolUseId,
      content,
    });
    return this;
  }

  build(): ContentBlock[] {
    return [...this._blocks];
  }

  toStringOrArray(): string | ContentBlock[] {
    if (!this.hasImages && this._blocks.every(b => b.type === 'text')) {
      return this.textContent;
    }
    return this.build();
  }

  clear(): void {
    this._blocks = [];
  }
}
