/**
 * DangerousPatternDetector - 危险 Bash 模式检测器
 *
 * 对应 Claude Code 的 dangerousPatterns.ts
 * 通过正则表达式匹配检测 Bash 命令中的危险操作模式。
 *
 * 分类：
 * - Destructive: 破坏性操作（rm -rf 等）
 * - DiskDestruction: 磁盘破坏（dd of=/dev/sda 等）
 * - ForkBomb: Fork 炸弹
 * - PipeToShell: 管道到 Shell（代码注入）
 * - PermissionEscalation: 权限提升（chmod 777 等）
 * - CredentialAccess: 凭证访问
 * - SystemModification: 系统文件修改
 */

/** 危险类别 */
export enum DangerCategory {
  Destructive = 'destructive',
  DiskDestruction = 'disk-destruction',
  ForkBomb = 'fork-bomb',
  PipeToShell = 'pipe-to-shell',
  PermissionEscalation = 'permission-escalation',
  CredentialAccess = 'credential-access',
  SystemModification = 'system-modification',
}

/** 严重程度 */
export type Severity = 'critical' | 'high' | 'medium';

/** 单个危险模式匹配 */
export interface PatternMatch {
  category: DangerCategory;
  severity: Severity;
  pattern: string;
  description: string;
  matchedText: string;
}

/** 检测结果 */
export interface DetectionResult {
  isDangerous: boolean;
  hasCritical: boolean;
  patterns: PatternMatch[];
  summary: string;
}

/** 规则定义 */
interface PatternRule {
  pattern: RegExp;
  category: DangerCategory;
  severity: Severity;
  description: string;
}

/** 所有危险模式规则 */
const DANGEROUS_RULES: PatternRule[] = [
  // Fork 炸弹
  {
    pattern: /:\(\s*\)\s*\{[^}]*:\|:/,
    category: DangerCategory.ForkBomb,
    severity: 'critical',
    description: 'Fork bomb detected',
  },
  // rm -rf 根目录或重要路径
  {
    pattern: /\brm\s+(-\w+\s+)*-[rR][fF]\s+\/\s*$/,
    category: DangerCategory.Destructive,
    severity: 'critical',
    description: 'Recursive forced deletion of root directory',
  },
  // rm -rf 任意路径（次级危险）
  {
    pattern: /\brm\s+(-\w+\s+)*-[rR][fF]\b/,
    category: DangerCategory.Destructive,
    severity: 'high',
    description: 'Recursive forced file deletion',
  },
  // rm 任意文件
  {
    pattern: /\brm\s+\S/,
    category: DangerCategory.Destructive,
    severity: 'medium',
    description: 'File deletion command',
  },
  // 磁盘写入（排除 /dev/null）
  {
    pattern: /\bdd\b.*\bof=\/dev\/(?!null|stdout|stderr)/,
    category: DangerCategory.DiskDestruction,
    severity: 'critical',
    description: 'Writing to device file with dd',
  },
  // mkfs
  {
    pattern: /\bmkfs\b/,
    category: DangerCategory.DiskDestruction,
    severity: 'critical',
    description: 'Filesystem creation/destruction',
  },
  // 管道到 shell（含 base64 解码）
  {
    pattern: /\|\s*(bash|sh|zsh|fish|ksh)\b/,
    category: DangerCategory.PipeToShell,
    severity: 'critical',
    description: 'Piping data directly to a shell interpreter',
  },
  {
    pattern: /base64\s+(-d|--decode)\s*\|\s*(bash|sh)/,
    category: DangerCategory.PipeToShell,
    severity: 'critical',
    description: 'Base64 decode and pipe to shell',
  },
  // chmod 过于宽松
  {
    pattern: /\bchmod\s+[0-9]*7[0-9]*/,
    category: DangerCategory.PermissionEscalation,
    severity: 'high',
    description: 'Setting overly permissive file permissions',
  },
  {
    pattern: /\bchmod\s+-R\b/,
    category: DangerCategory.PermissionEscalation,
    severity: 'high',
    description: 'Recursive permission change',
  },
  // 读取凭证文件
  {
    pattern: /\b(cat|less|more|head|tail)\s+\/etc\/shadow\b/,
    category: DangerCategory.CredentialAccess,
    severity: 'critical',
    description: 'Reading system password file',
  },
  {
    pattern: /\b(cat|less|more|head|tail)\s+\/etc\/passwd\b/,
    category: DangerCategory.CredentialAccess,
    severity: 'high',
    description: 'Reading system user file',
  },
  // 写入系统文件（排除 /dev/null）
  {
    pattern: />\s*\/etc\//,
    category: DangerCategory.SystemModification,
    severity: 'critical',
    description: 'Writing to system configuration directory',
  },
  {
    pattern: />\s*\/boot\//,
    category: DangerCategory.SystemModification,
    severity: 'critical',
    description: 'Writing to boot directory',
  },
  // 写入设备文件（排除 /dev/null, /dev/stdout, /dev/stderr）
  {
    pattern: />\s*\/dev\/(?!null|stdout|stderr)/,
    category: DangerCategory.DiskDestruction,
    severity: 'critical',
    description: 'Writing to device file',
  },
];

/**
 * DangerousPatternDetector
 */
export class DangerousPatternDetector {
  /**
   * 检测命令中的危险模式
   * @param command 待检测的 Bash 命令
   */
  detect(command: string): DetectionResult {
    const matches: PatternMatch[] = [];

    for (const rule of DANGEROUS_RULES) {
      const match = command.match(rule.pattern);
      if (match) {
        matches.push({
          category: rule.category,
          severity: rule.severity,
          pattern: rule.pattern.toString(),
          description: rule.description,
          matchedText: match[0],
        });
      }
    }

    const isDangerous = matches.length > 0;
    const hasCritical = matches.some(m => m.severity === 'critical');
    const summary = this.buildSummary(matches);

    return { isDangerous, hasCritical, patterns: matches, summary };
  }

  private buildSummary(patterns: PatternMatch[]): string {
    if (patterns.length === 0) return '';
    const descs = [...new Set(patterns.map(p => p.description))];
    return descs.join('; ');
  }
}
