/**
 * 第3层：业务逻辑层 - 系统提示词构建器
 *
 * 模块化构建系统提示词：
 * - 分 section 管理（身份、工具、规则、项目指令等）
 * - 优先级排序
 * - 条件启用/禁用
 * - token 估算
 * - 可克隆
 */

export interface PromptSection {
  id: string;
  title: string;
  content: string;
  /** 优先级，越大越靠前，默认 0 */
  priority?: number;
  /** 是否启用，默认 true */
  enabled?: boolean;
}

export class SystemPromptBuilder {
  private sections = new Map<string, PromptSection>();

  /** 添加或覆盖 section */
  addSection(section: PromptSection): void {
    this.sections.set(section.id, {
      ...section,
      priority: section.priority ?? 0,
      enabled: section.enabled ?? true,
    });
  }

  /** 移除 section */
  removeSection(id: string): boolean {
    return this.sections.delete(id);
  }

  /** 获取所有 section ID */
  getSectionIds(): string[] {
    return [...this.sections.keys()];
  }

  /** 构建最终提示词 */
  build(): string {
    const enabled = [...this.sections.values()]
      .filter(s => s.enabled !== false)
      .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

    if (enabled.length === 0) return '';

    return enabled
      .map(s => `# ${s.title}\n${s.content}`)
      .join('\n\n');
  }

  /** 估算 token 数（粗略：4 字符 ≈ 1 token） */
  estimateTokens(): number {
    const text = this.build();
    if (!text) return 0;
    return Math.ceil(text.length / 4);
  }

  /** 克隆 */
  clone(): SystemPromptBuilder {
    const cloned = new SystemPromptBuilder();
    for (const [id, section] of this.sections) {
      cloned.sections.set(id, { ...section });
    }
    return cloned;
  }

  /** 调试信息 */
  formatDebug(): string {
    const sections = [...this.sections.values()]
      .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

    const lines: string[] = [];
    lines.push(`系统提示词 (${sections.length} sections, ~${this.estimateTokens()} tokens)`);

    for (const s of sections) {
      const status = s.enabled !== false ? '✓' : '✗';
      const chars = s.content.length;
      lines.push(`  ${status} [${s.id}] ${s.title} (${chars} 字符, p=${s.priority ?? 0})`);
    }

    return lines.join('\n');
  }
}
