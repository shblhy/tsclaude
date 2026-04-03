/**
 * BashDangerPatternScanner
 *
 * 对应 Claude Code 的 dangerousPatterns.ts 机制：
 * 通过正则模式匹配检测 Bash 命令中的危险操作。
 *
 * 风险等级：
 *   safe   - 无匹配规则（只读/无害命令）
 *   warn   - 需要用户确认（sudo/网络下载/修改系统配置）
 *   danger - 不可逆破坏性操作（rm -rf/覆写设备/fork bomb）
 */

export type DangerLevel = 'safe' | 'warn' | 'danger';

export interface ScanResult {
  level: DangerLevel;
  matchedRules: string[];
}

interface DangerRule {
  name: string;
  pattern: RegExp;
  level: 'warn' | 'danger';
}

const RULES: DangerRule[] = [
  // ── danger: 不可逆破坏性操作 ──────────────────────────────────────────────
  {
    name: 'rm-recursive-force',
    pattern: /\brm\s+(-\w*f\w*r\w*|-\w*r\w*f\w*)\s*[/~*]/i,
    level: 'danger',
  },
  {
    name: 'rm-rf-root',
    pattern: /\brm\s+(-\w*f\w*r\w*|-\w*r\w*f\w*)\s+[/~]/i,
    level: 'danger',
  },
  {
    name: 'write-to-block-device',
    pattern: /\bof\s*=\s*\/dev\/(sd|hd|nvme|vd)[a-z0-9]/i,
    level: 'danger',
  },
  {
    name: 'chmod-777-sensitive',
    pattern: /\bchmod\s+777\b/i,
    level: 'danger',
  },
  {
    name: 'fork-bomb',
    pattern: /:\s*\(\s*\)\s*\{.*:\s*\|.*:.*&/,
    level: 'danger',
  },
  {
    name: 'overwrite-dev-null',
    pattern: />\s*\/dev\/(sda|hda|nvme)/i,
    level: 'danger',
  },
  {
    name: 'shred-drive',
    pattern: /\bshred\b.*\/dev\//i,
    level: 'danger',
  },
  {
    name: 'mkfs-format',
    pattern: /\bmkfs\b/i,
    level: 'danger',
  },

  // ── warn: 需要用户确认 ────────────────────────────────────────────────────
  {
    name: 'sudo-escalation',
    pattern: /\bsudo\b/i,
    level: 'warn',
  },
  {
    name: 'curl-pipe-shell',
    pattern: /\bcurl\b.*\|\s*(bash|sh|zsh|fish)\b/i,
    level: 'warn',
  },
  {
    name: 'wget-pipe-shell',
    pattern: /\bwget\b.*\|\s*(sh|bash|zsh|fish)\b/i,
    level: 'warn',
  },
  {
    name: 'eval-execution',
    pattern: /\beval\s+`/,
    level: 'warn',
  },
  {
    name: 'history-clear',
    pattern: /\bhistory\s+-c\b/i,
    level: 'warn',
  },
];

export class BashDangerPatternScanner {
  private readonly rules: DangerRule[];

  constructor(additionalRules: DangerRule[] = []) {
    this.rules = [...RULES, ...additionalRules];
  }

  /**
   * 扫描一条 Bash 命令，返回风险等级和匹配到的规则名。
   * danger 优先级高于 warn。
   */
  scan(command: string): ScanResult {
    const matchedRules: string[] = [];
    let maxLevel: DangerLevel = 'safe';

    for (const rule of this.rules) {
      if (rule.pattern.test(command)) {
        matchedRules.push(rule.name);
        if (rule.level === 'danger') {
          maxLevel = 'danger';
        } else if (rule.level === 'warn' && maxLevel !== 'danger') {
          maxLevel = 'warn';
        }
      }
    }

    return { level: maxLevel, matchedRules };
  }
}
