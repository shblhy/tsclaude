/**
 * PermissionPromptUI - 权限询问终端 UI 组件
 *
 * 格式化权限对话框消息，解析用户选择，生成永久规则
 * 对应 Claude Code 中 PermissionDialog 的核心逻辑
 */

export type PermissionChoice = 'allow_once' | 'allow_always' | 'deny' | 'deny_always';

export interface PromptOptions {
  toolName: string;
  command: string;
  description?: string;
}

export interface PermissionRule {
  action: 'allow' | 'deny';
  pattern: string;
}

export interface DecisionRecord {
  toolName: string;
  command: string;
  choice: PermissionChoice;
  timestamp: Date;
}

const CHOICE_MAP: Record<string, PermissionChoice> = {
  y: 'allow_once',
  yes: 'allow_once',
  n: 'deny',
  no: 'deny',
  a: 'allow_always',
  always: 'allow_always',
  d: 'deny_always',
  never: 'deny_always',
};

export class PermissionPromptUI {
  private history: DecisionRecord[] = [];

  formatPrompt(options: PromptOptions): string {
    const { toolName, command, description } = options;
    const lines: string[] = [
      `Claude wants to run: ${toolName}(${command})`,
    ];
    if (description) {
      lines.push(`Description: ${description}`);
    }
    lines.push('Allow? [y]es / [n]o / [a]lways / [d]eny always');
    return lines.join('\n');
  }

  parseChoice(input: string): PermissionChoice | null {
    const normalized = input.trim().toLowerCase();
    return CHOICE_MAP[normalized] ?? null;
  }

  generateRule(
    toolName: string,
    command: string,
    choice: PermissionChoice,
  ): PermissionRule | null {
    if (choice === 'allow_once' || choice === 'deny') return null;

    return {
      action: choice === 'allow_always' ? 'allow' : 'deny',
      pattern: `${toolName}(${command})`,
    };
  }

  recordDecision(toolName: string, command: string, choice: PermissionChoice): void {
    this.history.push({ toolName, command, choice, timestamp: new Date() });
  }

  getDecisionHistory(): DecisionRecord[] {
    return [...this.history];
  }

  getDenialCount(): number {
    return this.history.filter(
      r => r.choice === 'deny' || r.choice === 'deny_always',
    ).length;
  }
}
