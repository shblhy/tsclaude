/**
 * 第2层：UI 层 - CLI 启动横幅渲染器
 *
 * 对应 Claude Code 的 CLI 启动时打印的版本/模型/权限模式信息
 *
 * 功能：
 * 1. 版本、模型、权限模式、工作目录显示
 * 2. 会话 ID 截断显示（前8位）
 * 3. 危险模式警告（bypassPermissions、plan 只读提示）
 * 4. compact 精简模式
 * 5. noColor 纯文本模式
 */

export interface BannerOptions {
  version: string;
  model: string;
  permissionMode: string;
  cwd: string;
  sessionId?: string;
  compact?: boolean;
  noColor?: boolean;
}

// ANSI 颜色码
const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
};

function c(code: string, text: string, noColor: boolean): string {
  return noColor ? text : `${code}${text}${ANSI.reset}`;
}

/**
 * 渲染启动横幅为字符串
 */
export function renderStartupBanner(opts: BannerOptions): string {
  const { version, model, permissionMode, cwd, sessionId, compact = false, noColor = false } = opts;

  if (compact) {
    return `claude-code v${version}  ${model}  [${permissionMode}]`;
  }

  const lines: string[] = [];

  // 标题行
  lines.push(
    c(ANSI.bold + ANSI.cyan, `claude-code`, noColor) +
    c(ANSI.gray, ` v${version}`, noColor)
  );

  // 模型
  lines.push(
    c(ANSI.dim, 'Model:      ', noColor) +
    c(ANSI.green, model, noColor)
  );

  // 权限模式
  const modeLabel = formatPermissionMode(permissionMode, noColor);
  lines.push(
    c(ANSI.dim, 'Permission: ', noColor) + modeLabel
  );

  // 工作目录
  lines.push(
    c(ANSI.dim, 'Working dir:', noColor) + ' ' +
    c(ANSI.cyan, cwd, noColor)
  );

  // 会话 ID（截断前8位）
  if (sessionId) {
    const short = sessionId.slice(0, 8);
    lines.push(
      c(ANSI.dim, 'Session:    ', noColor) +
      c(ANSI.gray, short + '...', noColor)
    );
  }

  // 危险模式警告
  const warning = buildWarning(permissionMode, noColor);
  if (warning) {
    lines.push('');
    lines.push(warning);
  }

  return lines.join('\n');
}

function formatPermissionMode(mode: string, noColor: boolean): string {
  switch (mode) {
    case 'bypassPermissions':
      return c(ANSI.red + ANSI.bold, mode, noColor);
    case 'plan':
      return c(ANSI.yellow, mode, noColor) + c(ANSI.dim, ' (read-only)', noColor);
    case 'acceptEdits':
      return c(ANSI.yellow, mode, noColor);
    default:
      return c(ANSI.reset, mode, noColor);
  }
}

function buildWarning(mode: string, noColor: boolean): string | null {
  if (mode === 'bypassPermissions') {
    return c(
      ANSI.red + ANSI.bold,
      '⚠  WARNING: bypassPermissions mode is active — all tool calls auto-approved (danger!)',
      noColor,
    );
  }
  if (mode === 'plan') {
    return c(ANSI.yellow, '  Plan mode: read-only, no file modifications will be made.', noColor);
  }
  return null;
}

/**
 * 启动横幅构建器类（方便链式调用和测试）
 */
export class StartupBanner {
  private readonly _opts: BannerOptions;

  constructor(opts: BannerOptions) {
    this._opts = opts;
  }

  build(): string {
    return renderStartupBanner(this._opts);
  }
}
