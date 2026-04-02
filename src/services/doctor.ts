/**
 * 第3层：服务层 - 安装诊断
 *
 * 对应 Claude Code 的 /doctor 命令（src/utils/doctorDiagnostic.ts + screens/Doctor.tsx）
 *
 * 核心职责：
 * - 检查版本信息
 * - 验证配置文件
 * - 检查 API Key
 * - 检查工具可用性
 * - 检查 MCP 配置
 * - 汇总诊断结果
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { execSync } from 'node:child_process';

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';

export interface CheckResult {
  name: string;
  status: CheckStatus;
  message: string;
  detail?: string;
}

export interface DiagnosticSummary {
  total: number;
  pass: number;
  warn: number;
  fail: number;
}

export interface DiagnosticResult {
  checks: CheckResult[];
  summary: DiagnosticSummary;
}

/** 获取 tsclaude 版本 */
function getVersion(): string {
  try {
    const pkgPath = path.resolve(__dirname, '..', 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      return pkg.version || '0.0.0';
    }
  } catch { /* ignore */ }
  return '0.1.0'; // fallback
}

/** 检查命令是否可用 */
function isCommandAvailable(cmd: string): boolean {
  try {
    execSync(`which ${cmd}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

/** 运行完整诊断 */
export function runDiagnostic(cwd: string): DiagnosticResult {
  const checks: CheckResult[] = [];

  // 1. 版本信息
  checks.push({
    name: '版本',
    status: 'info',
    message: `tsclaude v${getVersion()}`,
  });

  // 2. Node.js 版本
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0], 10);
  checks.push({
    name: 'Node.js',
    status: majorVersion >= 18 ? 'pass' : 'warn',
    message: `${nodeVersion}${majorVersion < 18 ? '（建议 >= 18）' : ''}`,
  });

  // 3. 工作目录
  checks.push({
    name: '工作目录',
    status: 'info',
    message: cwd,
  });

  // 4. API Key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) {
    const masked = apiKey.slice(0, 7) + '...' + apiKey.slice(-4);
    checks.push({
      name: 'API Key',
      status: 'pass',
      message: `已配置 (${masked})`,
    });
  } else {
    checks.push({
      name: 'API Key',
      status: 'warn',
      message: '未设置 ANTHROPIC_API_KEY 环境变量',
    });
  }

  // 5. 项目配置文件
  const settingsPath = path.join(cwd, '.tsclaude', 'settings.json');
  if (fs.existsSync(settingsPath)) {
    try {
      const content = fs.readFileSync(settingsPath, 'utf-8');
      JSON.parse(content); // validate JSON
      checks.push({
        name: '项目配置',
        status: 'pass',
        message: settingsPath,
      });
    } catch {
      checks.push({
        name: '项目配置',
        status: 'warn',
        message: `${settingsPath}（JSON 格式错误）`,
      });
    }
  } else {
    checks.push({
      name: '项目配置',
      status: 'info',
      message: '未找到 .tsclaude/settings.json（可用 /init 创建）',
    });
  }

  // 6. 用户全局配置
  const userSettingsPath = path.join(os.homedir(), '.tsclaude', 'settings.json');
  if (fs.existsSync(userSettingsPath)) {
    try {
      fs.readFileSync(userSettingsPath, 'utf-8');
      checks.push({
        name: '用户配置',
        status: 'pass',
        message: userSettingsPath,
      });
    } catch {
      checks.push({
        name: '用户配置',
        status: 'warn',
        message: `${userSettingsPath}（读取失败）`,
      });
    }
  } else {
    checks.push({
      name: '用户配置',
      status: 'info',
      message: '未找到全局配置',
    });
  }

  // 7. CLAUDE.md
  const claudeMdPath = path.join(cwd, 'CLAUDE.md');
  if (fs.existsSync(claudeMdPath)) {
    const size = fs.statSync(claudeMdPath).size;
    checks.push({
      name: 'CLAUDE.md',
      status: 'pass',
      message: `已找到（${size} 字节）`,
    });
  } else {
    checks.push({
      name: 'CLAUDE.md',
      status: 'info',
      message: '未找到 CLAUDE.md',
    });
  }

  // 8. MCP 服务器配置
  let mcpServers: Record<string, unknown> = {};
  try {
    if (fs.existsSync(settingsPath)) {
      const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      if (settings.mcpServers && typeof settings.mcpServers === 'object') {
        mcpServers = settings.mcpServers;
      }
    }
  } catch { /* ignore */ }

  const mcpNames = Object.keys(mcpServers);
  if (mcpNames.length > 0) {
    checks.push({
      name: 'MCP 服务器',
      status: 'info',
      message: `已配置 ${mcpNames.length} 个: ${mcpNames.join(', ')}`,
    });
  } else {
    checks.push({
      name: 'MCP 服务器',
      status: 'info',
      message: '未配置 MCP 服务器',
    });
  }

  // 9. 工具可用性（外部命令）
  const extTools = ['git', 'rg', 'node'];
  const available = extTools.filter(t => isCommandAvailable(t));
  const missing = extTools.filter(t => !isCommandAvailable(t));
  checks.push({
    name: '工具',
    status: missing.length > 0 ? 'warn' : 'pass',
    message: `可用: ${available.join(', ')}${missing.length > 0 ? ` | 缺少: ${missing.join(', ')}` : ''}`,
  });

  // 10. Git 状态
  try {
    const gitStatus = execSync('git rev-parse --is-inside-work-tree', {
      cwd,
      stdio: 'pipe',
    }).toString().trim();
    if (gitStatus === 'true') {
      const branch = execSync('git branch --show-current', {
        cwd,
        stdio: 'pipe',
      }).toString().trim();
      checks.push({
        name: 'Git',
        status: 'pass',
        message: `仓库已初始化，当前分支: ${branch || 'HEAD detached'}`,
      });
    }
  } catch {
    checks.push({
      name: 'Git',
      status: 'info',
      message: '不在 Git 仓库中',
    });
  }

  // 11. 平台信息
  checks.push({
    name: '平台',
    status: 'info',
    message: `${os.platform()} ${os.arch()} (${os.release()})`,
  });

  // 汇总
  const summary: DiagnosticSummary = {
    total: checks.length,
    pass: checks.filter(c => c.status === 'pass').length,
    warn: checks.filter(c => c.status === 'warn').length,
    fail: checks.filter(c => c.status === 'fail').length,
  };

  return { checks, summary };
}

/** 状态图标 */
const STATUS_ICON: Record<CheckStatus, string> = {
  pass: '\u2714', // checkmark
  warn: '\u26A0', // warning
  fail: '\u2718', // cross
  info: '\u2139', // info
};

/** 格式化诊断结果为终端输出 */
export function formatDiagnostic(result: DiagnosticResult): string {
  const lines: string[] = [];

  lines.push('');
  lines.push('  ===== tsclaude 诊断报告 =====');
  lines.push('');

  for (const check of result.checks) {
    const icon = STATUS_ICON[check.status];
    lines.push(`  ${icon} ${check.name}: ${check.message}`);
    if (check.detail) {
      lines.push(`    └ ${check.detail}`);
    }
  }

  lines.push('');
  const { total, pass, warn, fail } = result.summary;
  const info = total - pass - warn - fail;
  lines.push(`  汇总: ${total} 项检查, ${pass} 通过, ${warn} 警告, ${fail} 失败, ${info} 信息`);
  lines.push('');

  return lines.join('\n');
}
