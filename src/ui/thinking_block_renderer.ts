/**
 * ThinkingBlockRenderer - thinking 块 UI 渲染器
 *
 * 处理 Claude extended thinking 内容块在终端中的折叠/展开渲染
 * 对应 Claude Code 中 ThinkingBlock 组件的渲染逻辑
 */

export interface RenderOptions {
  collapsed?: boolean;
  summaryMaxLength?: number;
  prefix?: string;
}

export interface RenderResult {
  content: string;
  summary: string;
  visible: boolean;
  isEmpty: boolean;
  charCount: number;
}

export interface RendererStats {
  totalRendered: number;
  expandedCount: number;
}

export class ThinkingBlockRenderer {
  private expandedBlocks = new Map<string, boolean>();
  private renderCount = 0;

  render(content: string, options: RenderOptions): RenderResult {
    this.renderCount++;
    const isEmpty = content.length === 0;
    const collapsed = options.collapsed ?? true;
    const maxLen = options.summaryMaxLength ?? 60;

    const summary = isEmpty
      ? '思考（空）'
      : content.length > maxLen
        ? content.slice(0, maxLen) + '...'
        : `思考（${content.length} 字符）`;

    return {
      content,
      summary,
      visible: !collapsed,
      isEmpty,
      charCount: content.length,
    };
  }

  renderMultiple(blocks: string[], options: RenderOptions): RenderResult[] {
    return blocks.map(b => this.render(b, options));
  }

  /** 切换块的折叠状态，返回切换后的展开状态 */
  toggle(blockId: string, currentExpanded: boolean): boolean {
    const next = !currentExpanded;
    this.expandedBlocks.set(blockId, next);
    return next;
  }

  isExpanded(blockId: string): boolean {
    return this.expandedBlocks.get(blockId) ?? false;
  }

  formatForTerminal(content: string, options: RenderOptions): string {
    const prefix = options.prefix ?? '';
    const collapsed = options.collapsed ?? false;

    if (collapsed) {
      const maxLen = options.summaryMaxLength ?? 60;
      const summary = content.length > maxLen
        ? content.slice(0, maxLen) + '...'
        : content;
      return `${prefix}[思考] ${summary}`;
    }

    const lines = content.split('\n').map(l => `${prefix}${l}`);
    return [`${prefix}[思考 开始]`, ...lines, `${prefix}[思考 结束]`].join('\n');
  }

  getStats(): RendererStats {
    const expandedCount = Array.from(this.expandedBlocks.values()).filter(Boolean).length;
    return {
      totalRendered: this.renderCount,
      expandedCount,
    };
  }
}
