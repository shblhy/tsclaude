/**
 * ModelSwitchManager - 运行时模型切换管理器
 *
 * 支持 /model 命令在对话中切换模型，维护切换历史
 * 对应 Claude Code 中的 model alias 解析与模型切换逻辑
 */

export interface ModelSwitchOptions {
  defaultModel: string;
  availableModels: string[];
}

export interface SwitchResult {
  success: boolean;
  model?: string;
  error?: string;
}

export interface SwitchHistoryEntry {
  from: string;
  to: string;
  timestamp: Date;
}

// 短别名到模型名的匹配策略
const ALIAS_MAP: Record<string, string> = {
  opus: 'opus',
  sonnet: 'sonnet',
  haiku: 'haiku',
};

export class ModelSwitchManager {
  private current: string;
  private readonly defaultModel: string;
  private readonly availableModels: string[];
  private history: SwitchHistoryEntry[] = [];

  constructor(options: ModelSwitchOptions) {
    this.defaultModel = options.defaultModel;
    this.current = options.defaultModel;
    this.availableModels = [...options.availableModels];
  }

  getCurrentModel(): string {
    return this.current;
  }

  switchTo(model: string): SwitchResult {
    if (!this.availableModels.includes(model)) {
      return { success: false, error: `Unknown model: ${model}` };
    }
    const from = this.current;
    this.history.push({ from, to: model, timestamp: new Date() });
    this.current = model;
    return { success: true, model };
  }

  resolveAlias(alias: string): string {
    // 如果已是完整模型名，直接返回
    if (this.availableModels.includes(alias)) return alias;

    const fragment = ALIAS_MAP[alias.toLowerCase()];
    if (!fragment) return alias;

    const match = this.availableModels.find(m => m.includes(fragment));
    return match ?? alias;
  }

  switchByAlias(alias: string): SwitchResult {
    const resolved = this.resolveAlias(alias);
    return this.switchTo(resolved);
  }

  getHistory(): SwitchHistoryEntry[] {
    return [...this.history];
  }

  getAvailableModels(): string[] {
    return [...this.availableModels];
  }

  reset(): void {
    this.current = this.defaultModel;
    this.history = [];
  }
}
