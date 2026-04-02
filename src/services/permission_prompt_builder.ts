/**
 * 第3层：服务层 - 权限提示构建器
 *
 * 为工具调用生成用户权限确认提示：
 * - 风险级别评估（low/medium/high）
 * - 摘要和详情生成
 * - 危险命令警告
 * - 允许/拒绝/永久允许选项
 */

export type RiskLevel = 'low' | 'medium' | 'high';

export interface PermissionPrompt {
  toolName: string;
  riskLevel: RiskLevel;
  summary: string;
  detail: string;
  warnings: string[];
  options: string[];
}

export interface BuildOptions {
  toolName: string;
  args: Record<string, unknown>;
  showAlwaysOption?: boolean;
}

const LOW_RISK_TOOLS = new Set(['Read', 'Glob', 'Grep', 'WebSearch']);
const HIGH_RISK_TOOLS = new Set(['Bash']);
const DANGEROUS_PATTERNS = [
  /\brm\s+-rf?\b/,
  /\bsudo\b/,
  /\bchmod\s+777\b/,
  /\bdd\s+if=/,
  /\bmkfs\b/,
  />\s*\/dev\//,
];

export class PermissionPromptBuilder {
  /** 构建权限提示 */
  static build(options: BuildOptions): PermissionPrompt {
    const { toolName, args, showAlwaysOption } = options;

    const riskLevel = this.assessRisk(toolName, args);
    const summary = this.buildSummary(toolName, args);
    const detail = this.buildDetail(toolName, args);
    const warnings = this.detectWarnings(toolName, args);

    const promptOptions = ['allow', 'deny'];
    if (showAlwaysOption) {
      promptOptions.push('always');
    }

    return {
      toolName,
      riskLevel,
      summary,
      detail,
      warnings,
      options: promptOptions,
    };
  }

  /** 格式化为可显示的文本 */
  static format(prompt: PermissionPrompt): string {
    const lines: string[] = [];
    lines.push(`[${prompt.riskLevel.toUpperCase()}] ${prompt.summary}`);
    if (prompt.detail) {
      lines.push(`  ${prompt.detail}`);
    }
    for (const w of prompt.warnings) {
      lines.push(`  WARNING: ${w}`);
    }
    lines.push(`  Options: ${prompt.options.join(' / ')}`);
    return lines.join('\n');
  }

  private static assessRisk(toolName: string, args: Record<string, unknown>): RiskLevel {
    if (LOW_RISK_TOOLS.has(toolName)) return 'low';
    if (HIGH_RISK_TOOLS.has(toolName)) return 'high';
    return 'medium';
  }

  private static buildSummary(toolName: string, args: Record<string, unknown>): string {
    const filePath = args.file_path as string | undefined;
    if (filePath) {
      const fileName = filePath.split('/').pop() || filePath;
      return `${toolName}: ${fileName}`;
    }

    const command = args.command as string | undefined;
    if (command) {
      const short = command.length > 60 ? command.slice(0, 57) + '...' : command;
      return `${toolName}: ${short}`;
    }

    const pattern = args.pattern as string | undefined;
    if (pattern) {
      return `${toolName}: pattern="${pattern}"`;
    }

    return `${toolName}`;
  }

  private static buildDetail(toolName: string, args: Record<string, unknown>): string {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(args)) {
      if (typeof value === 'string') {
        const display = value.length > 100 ? value.slice(0, 97) + '...' : value;
        parts.push(`${key}: ${display}`);
      }
    }
    return parts.join(', ');
  }

  private static detectWarnings(toolName: string, args: Record<string, unknown>): string[] {
    const warnings: string[] = [];
    const command = args.command as string | undefined;

    if (command) {
      for (const pattern of DANGEROUS_PATTERNS) {
        if (pattern.test(command)) {
          warnings.push(`Potentially dangerous command detected: ${command.slice(0, 50)}`);
          break;
        }
      }
    }

    return warnings;
  }
}
