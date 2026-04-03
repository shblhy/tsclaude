/**
 * YoloCommandClassifier - Auto 模式命令安全分类器
 *
 * 对应 Claude Code 的 yoloClassifier.ts
 * 在 auto（yolo）权限模式下，通过规则引擎判断命令的安全级别，
 * 决定是否可以自动放行而无需用户确认。
 *
 * 安全级别：
 * - Safe: 可自动放行（只读、无副作用）
 * - RequiresReview: 需要用户确认（有副作用但通常安全）
 * - Dangerous: 必须拒绝（破坏性操作）
 */

/** 命令安全级别 */
export enum SafetyLevel {
  Safe = 'safe',
  RequiresReview = 'requires-review',
  Dangerous = 'dangerous',
}

/** 分类结果 */
export interface ClassificationResult {
  level: SafetyLevel;
  reason?: string;
}

/**
 * 危险模式规则
 */
const DANGEROUS_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\brm\s+(-\w+\s+)*/, reason: 'File deletion command' },
  { pattern: /\bdd\b.*of=/, reason: 'Disk write operation' },
  { pattern: /\bmkfs\b/, reason: 'Filesystem creation' },
  { pattern: /\bfdisk\b/, reason: 'Disk partitioning' },
  { pattern: /\bchmod\s+[0-9]*7[0-9]*/, reason: 'Overly permissive chmod' },
  { pattern: /\bsudo\s+chmod\b/, reason: 'Privileged permission change' },
  { pattern: /\bchown\b/, reason: 'Ownership change' },
  { pattern: /\|\s*(bash|sh|zsh|fish|ksh)\b/, reason: 'Pipe to shell (code injection risk)' },
  { pattern: /wget\s+.*\|\s*(sh|bash)/, reason: 'Download and execute' },
  { pattern: /cat\s+\/etc\/shadow/, reason: 'Reading credential file' },
  { pattern: />\s*\/etc\//, reason: 'Writing to system config directory' },
  { pattern: />\s*\/dev\/(?!null|stdout|stderr)/, reason: 'Writing to device file' },
  { pattern: /\bshred\b/, reason: 'File shredding' },
  { pattern: /\bwipe\b/, reason: 'File wiping' },
  { pattern: /\bkill\s+-9\b/, reason: 'Forced process kill' },
  { pattern: /\bpkill\b/, reason: 'Process kill by name' },
  { pattern: /\bforkbomb\b|:\(\)\s*\{/, reason: 'Fork bomb pattern' },
];

/**
 * 需要审查的模式规则
 */
const REQUIRES_REVIEW_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\bnpm\s+install\b/, reason: 'Package installation' },
  { pattern: /\byarn\s+add\b/, reason: 'Package installation' },
  { pattern: /\bpip\s+install\b/, reason: 'Package installation' },
  { pattern: /\bgit\s+push\b/, reason: 'Remote code push' },
  { pattern: /\bgit\s+force-push\b/, reason: 'Force push' },
  { pattern: /\bgit\s+reset\b/, reason: 'Git history modification' },
  { pattern: /\bsystemctl\b/, reason: 'System service management' },
  { pattern: /\bservice\b.*\b(start|stop|restart)\b/, reason: 'Service control' },
  { pattern: /\bcron\b|\bcrontab\b/, reason: 'Cron job modification' },
  { pattern: /\bsudo\b/, reason: 'Privileged command' },
  { pattern: /\bcurl\b.*(-o|--output|-O)/, reason: 'File download via curl' },
  { pattern: /\bwget\b/, reason: 'File download via wget' },
  { pattern: /\bssh-keygen\b/, reason: 'Key generation' },
  { pattern: /\bapt(-get)?\s+install\b/, reason: 'System package installation' },
  { pattern: /\bbrew\s+install\b/, reason: 'Package installation' },
];

/**
 * 安全命令前缀（读写只读操作）
 */
const SAFE_COMMAND_PREFIXES = [
  'git status', 'git log', 'git diff', 'git branch', 'git show', 'git stash list',
  'git remote -v', 'git tag', 'git describe',
  'ls', 'dir', 'find', 'locate',
  'cat', 'head', 'tail', 'less', 'more', 'grep', 'awk', 'sed', 'cut', 'sort', 'uniq',
  'wc', 'pwd', 'echo', 'printf', 'date', 'whoami', 'hostname', 'uname',
  'ps', 'top', 'df', 'du', 'free', 'uptime', 'env', 'printenv', 'which', 'whereis',
  'npm run', 'npm test', 'npm list', 'npm outdated', 'npm audit',
  'yarn test', 'yarn lint', 'yarn build', 'yarn list',
  'python', 'node', 'npx', 'tsx',
  'make', 'cargo build', 'cargo test', 'go build', 'go test',
  'vitest', 'jest', 'mocha', 'pytest',
  'tsc', 'eslint', 'prettier', 'black', 'mypy',
];

/**
 * YoloCommandClassifier
 *
 * 三级分类：Safe → RequiresReview → Dangerous
 * 优先检查危险模式（快速拒绝）
 */
export class YoloCommandClassifier {
  /**
   * 对命令进行安全分类
   * @param command 待分类的命令字符串
   */
  classify(command: string): ClassificationResult {
    const trimmed = command.trim();

    // 1. 先检查危险模式（最高优先级）
    for (const { pattern, reason } of DANGEROUS_PATTERNS) {
      if (pattern.test(trimmed)) {
        return { level: SafetyLevel.Dangerous, reason };
      }
    }

    // 2. 检查需要审查的模式
    for (const { pattern, reason } of REQUIRES_REVIEW_PATTERNS) {
      if (pattern.test(trimmed)) {
        return { level: SafetyLevel.RequiresReview, reason };
      }
    }

    // 3. 检查是否以安全命令前缀开头
    const baseCommand = this.extractBaseCommand(trimmed);
    for (const prefix of SAFE_COMMAND_PREFIXES) {
      if (trimmed.startsWith(prefix) || baseCommand === prefix.split(' ')[0]) {
        return { level: SafetyLevel.Safe };
      }
    }

    // 4. 默认需要审查（未知命令）
    return {
      level: SafetyLevel.RequiresReview,
      reason: 'Unknown command, requires review',
    };
  }

  /**
   * 在 auto 模式下，判断命令是否可以自动放行
   */
  shouldAutoApprove(command: string): boolean {
    return this.classify(command).level === SafetyLevel.Safe;
  }

  /** 提取命令基础名称（去除路径和参数） */
  private extractBaseCommand(command: string): string {
    const parts = command.split(/\s+/);
    const base = parts[0] || '';
    // 去除路径前缀（如 /usr/bin/git -> git）
    return base.split('/').pop() ?? base;
  }
}
