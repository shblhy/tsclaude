/**
 * SystemPromptAssembler
 *
 * 对应 Claude Code 的 fetchSystemPromptParts 机制：
 * 按优先级顺序合并多个系统提示词片段（base、user、project、memory）。
 *
 * 优先级（priority）越小越靠前：
 *   0 = base identity（最先）
 *   1 = user preferences
 *   2 = project rules (CLAUDE.md)
 *   3 = auto memory / session memory（最后）
 */

export interface PromptPart {
  /** 唯一标识，重复添加时覆盖旧值 */
  key: string;
  /** 提示词内容 */
  content: string;
  /** 排列优先级，数值越小越靠前 */
  priority: number;
}

export interface AssemblerOptions {
  /** 片段间分隔符，默认 '\n\n' */
  separator?: string;
}

export class SystemPromptAssembler {
  private readonly separator: string;
  private parts = new Map<string, PromptPart>();

  constructor(options: AssemblerOptions = {}) {
    this.separator = options.separator ?? '\n\n';
  }

  /** 添加或覆盖一个提示词片段 */
  addPart(part: PromptPart): void {
    this.parts.set(part.key, { ...part });
  }

  /** 移除指定 key 的片段（不存在时静默忽略） */
  removePart(key: string): void {
    this.parts.delete(key);
  }

  /** 检查是否注册了指定 key 的片段 */
  hasPart(key: string): boolean {
    return this.parts.has(key);
  }

  /** 按 priority 升序合并所有片段 */
  build(): string {
    if (this.parts.size === 0) return '';
    const sorted = Array.from(this.parts.values()).sort((a, b) => a.priority - b.priority);
    return sorted.map(p => p.content).join(this.separator);
  }

  /**
   * 估算 build() 输出的 token 数（以字符数 / 4 近似）
   * 与 Claude Code 内部 token 计数方式一致
   */
  estimatedTokens(): number {
    const text = this.build();
    return Math.ceil(text.length / 4);
  }

  /** 清除所有片段 */
  clear(): void {
    this.parts.clear();
  }
}
