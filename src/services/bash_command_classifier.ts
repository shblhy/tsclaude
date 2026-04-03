/**
 * BashCommandClassifier - Bash 命令安全分类器
 *
 * 对应 Claude Code 的 bashClassifier.ts + yoloClassifier.ts
 * 将命令分为三个安全级别，用于权限决策流程
 *
 * 分级策略：
 * - Safe:    纯读操作（ls, cat, grep, git status 等），可自动放行
 * - Confirm: 写操作但无破坏性（npm install, git commit, mv 等），需用户确认
 * - Danger:  不可逆高危操作（rm -rf, git push -f, dd 等），强制询问
 */

export enum CommandSafetyLevel {
  Safe = 'safe',
  Confirm = 'confirm',
  Danger = 'danger',
}

interface ClassificationRule {
  pattern: RegExp;
  level: CommandSafetyLevel;
}

/** 高危规则（先检查，优先级最高） */
const DANGER_RULES: ClassificationRule[] = [
  // rm -rf / rm --recursive
  { pattern: /(?:^|[|;&])\s*rm\s+(?:-[a-zA-Z]*r[a-zA-Z]*|-[a-zA-Z]*f[a-zA-Z]*r|--recursive|--force.*--recursive)/i, level: CommandSafetyLevel.Danger },
  // git push --force / -f
  { pattern: /\bgit\s+push\b.*(?:--force|-f)\b/, level: CommandSafetyLevel.Danger },
  // git reset --hard
  { pattern: /\bgit\s+reset\s+--hard\b/, level: CommandSafetyLevel.Danger },
  // git clean -f (not -n dry-run)
  { pattern: /\bgit\s+clean\b(?!.*(?:-n|--dry-run)).*-[a-zA-Z]*f/, level: CommandSafetyLevel.Danger },
  // git branch -D
  { pattern: /\bgit\s+branch\s+(?:-D|--delete\s+--force)\b/, level: CommandSafetyLevel.Danger },
  // dd 写入块设备
  { pattern: /\bdd\b.*\bof=\/dev\//, level: CommandSafetyLevel.Danger },
  // mkfs 格式化
  { pattern: /\bmkfs\b/, level: CommandSafetyLevel.Danger },
  // chmod 777
  { pattern: /\bchmod\s+(?:-R\s+)?777\b/, level: CommandSafetyLevel.Danger },
  // > /dev/null (覆盖设备文件)  or truncate dangerous files
  { pattern: />+\s*\/dev\/(?!null|zero|stdin|stdout|stderr)/, level: CommandSafetyLevel.Danger },
];

/** 需要确认的规则 */
const CONFIRM_RULES: ClassificationRule[] = [
  // 包管理器安装
  { pattern: /\b(?:npm|yarn|pnpm)\s+(?:install|add|remove|uninstall|ci)\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bpip\s+(?:install|uninstall)\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bapt(?:-get)?\s+(?:install|remove|purge|update|upgrade)\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bbrew\s+(?:install|uninstall|remove|upgrade)\b/, level: CommandSafetyLevel.Confirm },
  // git 写操作
  { pattern: /\bgit\s+commit\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bgit\s+push\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bgit\s+merge\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bgit\s+rebase\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bgit\s+cherry-pick\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bgit\s+tag\b/, level: CommandSafetyLevel.Confirm },
  // 文件系统写操作
  { pattern: /(?:^|[|;&])\s*rm\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /(?:^|[|;&])\s*mv\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /(?:^|[|;&])\s*cp\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /(?:^|[|;&])\s*mkdir\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /(?:^|[|;&])\s*touch\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /(?:^|[|;&])\s*chmod\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /(?:^|[|;&])\s*chown\b/, level: CommandSafetyLevel.Confirm },
  // 重定向写文件
  { pattern: />{1,2}\s*\S+/, level: CommandSafetyLevel.Confirm },
  // 进程管理
  { pattern: /\bkill(?:all)?\b/, level: CommandSafetyLevel.Confirm },
  { pattern: /\bsudo\b/, level: CommandSafetyLevel.Confirm },
  // curl/wget 下载
  { pattern: /\b(?:curl|wget)\b.*(?:-[oO]|--output)/, level: CommandSafetyLevel.Confirm },
];

export class BashCommandClassifier {
  /**
   * 将命令分类为安全级别
   */
  classify(command: string): CommandSafetyLevel {
    const trimmed = command.trim();

    // 空命令和注释视为安全
    if (!trimmed || trimmed.startsWith('#')) {
      return CommandSafetyLevel.Safe;
    }

    // 先检查高危规则
    for (const rule of DANGER_RULES) {
      if (rule.pattern.test(trimmed)) {
        return CommandSafetyLevel.Danger;
      }
    }

    // 再检查需确认规则
    for (const rule of CONFIRM_RULES) {
      if (rule.pattern.test(trimmed)) {
        return CommandSafetyLevel.Confirm;
      }
    }

    // 默认安全
    return CommandSafetyLevel.Safe;
  }

  /**
   * 获取安全级别的人类可读标签
   */
  getSafetyLabel(level: CommandSafetyLevel): string {
    return level;
  }
}
