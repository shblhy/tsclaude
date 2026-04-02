/**
 * 第3层：服务层 - Bash 命令安全检查
 *
 * 对应 Claude Code 的 destructiveCommandWarning.ts
 *
 * 核心职责：
 * - 检测破坏性 shell 命令（rm -rf, git push --force 等）
 * - 返回人类可读的警告信息
 * - 用于权限检查时向用户展示风险提示
 */

export interface DestructivePattern {
  pattern: RegExp;
  warning: string;
}

/**
 * 破坏性命令模式列表
 *
 * 注意：
 * - 使用 (?:^|[|;&\n]) 锚定到语句开头，避免误报（如 echo "rm -rf"）
 * - git rm 等合法命令不应被检测
 */
const DESTRUCTIVE_PATTERNS: DestructivePattern[] = [
  // ── rm -rf / rm --recursive --force ──
  {
    pattern: /(?:^|[|;&\n])\s*rm\s+(?:-[a-zA-Z]*r[a-zA-Z]*\s+(?:-[a-zA-Z]*f[a-zA-Z]*\s+)?|-[a-zA-Z]*f[a-zA-Z]*\s+(?:-[a-zA-Z]*r[a-zA-Z]*\s+)?|--recursive\s+(?:--force\s+)?|--force\s+(?:--recursive\s+)?)/,
    warning: '注意: 可能递归强制删除文件',
  },

  // ── git push --force / -f / --force-with-lease ──
  {
    pattern: /\bgit\s+push\b[^|;&\n]*\s+(--force|--force-with-lease|-f)\b/,
    warning: '注意: 可能覆盖远程历史',
  },

  // ── git reset --hard ──
  {
    pattern: /\bgit\s+reset\s+--hard\b/,
    warning: '注意: 可能丢弃未提交的更改',
  },

  // ── git clean -f（排除 dry-run：-n 或 --dry-run）──
  {
    pattern: /\bgit\s+clean\b(?![^|;&\n]*(?:-[a-zA-Z]*n|--dry-run))[^|;&\n]*-[a-zA-Z]*f/,
    warning: '注意: 可能永久删除未追踪的文件',
  },

  // ── git stash drop/clear ──
  {
    pattern: /\bgit\s+stash\s+(drop|clear)\b/,
    warning: '注意: 可能永久删除暂存的更改',
  },

  // ── git branch -D（强制删除分支）──
  {
    pattern: /\bgit\s+branch\s+(?:-D|--delete\s+--force)\b/,
    warning: '注意: 可能强制删除分支',
  },

  // ── git checkout -- （丢弃工作区更改）──
  {
    pattern: /\bgit\s+checkout\s+--\s+/,
    warning: '注意: 可能丢弃工作区的修改',
  },

  // ── 数据库危险操作 ──
  {
    pattern: /\b(DROP|TRUNCATE)\s+(TABLE|DATABASE|SCHEMA)\b/i,
    warning: '注意: 可能删除或清空数据库对象',
  },

  // ── 磁盘格式化 ──
  {
    pattern: /\bmkfs\b/,
    warning: '注意: 可能格式化磁盘分区',
  },

  // ── dd 写入设备 ──
  {
    pattern: /\bdd\b[^|;&\n]*\bof=\/dev\//,
    warning: '注意: 可能直接写入磁盘设备',
  },

  // ── chmod -R 777 / 或 chown -R 对根目录 ──
  {
    pattern: /\bchmod\s+-R\s+\d+\s+\//,
    warning: '注意: 可能递归修改根目录文件权限',
  },
  {
    pattern: /\bchown\s+-R\s+\S+\s+\//,
    warning: '注意: 可能递归修改根目录文件所有者',
  },

  // ── kill -9 / killall ──
  {
    pattern: /\bkill\s+-9\b/,
    warning: '注意: 强制终止进程（无法清理资源）',
  },
  {
    pattern: /\bkillall\b/,
    warning: '注意: 可能终止多个进程',
  },
];

/**
 * 检查命令是否匹配已知的破坏性模式
 * 返回人类可读的警告字符串，或 null（无危险）
 */
export function getDestructiveCommandWarning(command: string): string | null {
  // 跳过引号内的内容（简单启发式：如果整个命令被引号包裹则跳过）
  // 但仍检查管道/复合命令中的各部分
  for (const { pattern, warning } of DESTRUCTIVE_PATTERNS) {
    if (pattern.test(command)) {
      return warning;
    }
  }
  return null;
}

/**
 * 快速布尔检查：命令是否具有破坏性
 */
export function isDestructiveCommand(command: string): boolean {
  return getDestructiveCommandWarning(command) !== null;
}
