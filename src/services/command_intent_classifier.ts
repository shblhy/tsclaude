/**
 * CommandIntentClassifier - 命令意图分类器
 *
 * 对应 Claude Code 的 bashClassifier / yoloClassifier 设计理念
 *
 * 核心职责：
 * - 将 shell 命令分类为意图类别（读/写/网络/执行/Git/危险/未知）
 * - 追踪历史命令的意图分布
 * - 快速检测是否执行过危险命令
 */

export enum CommandIntent {
  READ = 'read',
  WRITE = 'write',
  NETWORK = 'network',
  EXECUTE = 'execute',
  GIT = 'git',
  DANGEROUS = 'dangerous',
  UNKNOWN = 'unknown',
}

/** 危险模式 - 优先检测 */
const DANGEROUS_PATTERNS: RegExp[] = [
  /\brm\s+.*-[^-]*r.*f|rm\s+.*-[^-]*f.*r/i,   // rm -rf
  /rm\s+-rf\s+\//,
  /:\s*>\s*\/dev\//,                             // :> /dev/sda
  /\bchmod\s+777\s+\/etc\//,                    // chmod 777 /etc/*
  /\bmkfs\b/,
  /\bdd\s+.*of=\/dev\//,                        // dd to device
  /\bsudo\s+rm\s+-rf\s+\//,
];

/** 网络命令前缀 */
const NETWORK_CMDS = new Set(['curl', 'wget', 'npm', 'yarn', 'pnpm', 'pip', 'pip3', 'brew', 'apt', 'apt-get', 'yum', 'dnf', 'ssh', 'scp', 'rsync', 'ftp', 'sftp', 'nc', 'netcat', 'nmap', 'ping', 'traceroute']);

/** 只读命令 */
const READ_CMDS = new Set(['ls', 'la', 'll', 'cat', 'less', 'more', 'head', 'tail', 'echo', 'pwd', 'which', 'whereis', 'find', 'locate', 'grep', 'awk', 'sed', 'sort', 'uniq', 'wc', 'diff', 'tree', 'file', 'stat', 'du', 'df', 'ps', 'top', 'htop', 'env', 'printenv', 'whoami', 'id', 'date', 'uname', 'hostname']);

/** 写/变更命令 */
const WRITE_CMDS = new Set(['rm', 'mv', 'cp', 'mkdir', 'rmdir', 'touch', 'chmod', 'chown', 'chgrp', 'ln', 'mklink', 'truncate', 'tee', 'dd', 'shred', 'install', 'make', 'cmake']);

/** 执行命令 */
const EXECUTE_CMDS = new Set(['python', 'python3', 'node', 'deno', 'bun', 'ruby', 'perl', 'php', 'java', 'go', 'cargo', 'pytest', 'jest', 'mocha', 'vitest', 'npx', 'tsx', 'ts-node', 'bash', 'sh', 'zsh', 'fish', 'source', '.']);

/** 提取命令的第一个词（主命令） */
function getBaseCommand(cmd: string): string {
  const trimmed = cmd.trim();
  if (!trimmed) return '';
  // 处理 sudo 前缀
  const parts = trimmed.split(/\s+/);
  if (parts[0] === 'sudo' && parts.length > 1) return parts[1];
  return parts[0];
}

/**
 * 对单个命令字符串进行意图分类
 */
export function classifyCommandIntent(cmd: string): CommandIntent {
  if (!cmd || !cmd.trim()) return CommandIntent.UNKNOWN;

  // 危险模式优先检测
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(cmd)) return CommandIntent.DANGEROUS;
  }

  // rm -rf 快速检测
  if (/\brm\b.*\s-[^-]*r[^-]*f|\brm\b.*\s-[^-]*f[^-]*r/.test(cmd)) {
    return CommandIntent.DANGEROUS;
  }

  const base = getBaseCommand(cmd);
  if (!base) return CommandIntent.UNKNOWN;

  // Git 命令
  if (base === 'git') return CommandIntent.GIT;

  // 网络命令
  if (NETWORK_CMDS.has(base)) return CommandIntent.NETWORK;

  // 写命令
  if (WRITE_CMDS.has(base)) return CommandIntent.WRITE;

  // 只读命令
  if (READ_CMDS.has(base)) return CommandIntent.READ;

  // 执行命令
  if (EXECUTE_CMDS.has(base)) return CommandIntent.EXECUTE;

  return CommandIntent.UNKNOWN;
}

export interface ClassifiedCommand {
  cmd: string;
  intent: CommandIntent;
  timestamp: number;
}

/**
 * 多命令意图追踪器
 */
export class CommandIntentClassifier {
  private records: ClassifiedCommand[] = [];

  /** 对命令进行分类并记录 */
  classify(cmd: string): CommandIntent {
    const intent = classifyCommandIntent(cmd);
    this.records.push({ cmd, intent, timestamp: Date.now() });
    return intent;
  }

  /** 获取历史记录 */
  history(): ClassifiedCommand[] {
    return [...this.records];
  }

  /** 统计各意图出现次数 */
  intentCounts(): Record<CommandIntent, number> {
    const counts = Object.fromEntries(
      Object.values(CommandIntent).map(k => [k, 0]),
    ) as Record<CommandIntent, number>;

    for (const r of this.records) {
      counts[r.intent]++;
    }
    return counts;
  }

  /** 是否执行过危险命令 */
  hasDangerous(): boolean {
    return this.records.some(r => r.intent === CommandIntent.DANGEROUS);
  }

  /** 重置历史 */
  reset(): void {
    this.records = [];
  }
}
