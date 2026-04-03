/**
 * 第3层：服务层 - 错误驱动命令建议器
 *
 * 功能：
 * 1. 基于正则规则匹配错误模式
 * 2. 每种模式对应一组候选命令（含置信度和描述）
 * 3. 结果按置信度降序排列
 * 4. 无匹配返回空数组
 */

export interface CommandSuggestion {
  /** 建议执行的命令 */
  command: string;
  /** 命令说明 */
  description: string;
  /** 置信度 0-1 */
  confidence: number;
}

interface SuggestionRule {
  /** 匹配错误文本的正则 */
  pattern: RegExp;
  /** 生成建议的工厂（可使用匹配组） */
  suggestions: (match: RegExpMatchArray) => CommandSuggestion[];
}

// ──────────────────────────────────────────────────────────
// 规则库
// ──────────────────────────────────────────────────────────

const RULES: SuggestionRule[] = [
  // command not found
  {
    pattern: /command not found[:\s]+(\S+)|(\S+):\s*command not found/i,
    suggestions: (m) => {
      const cmd = m[1] || m[2] || 'package';
      return [
        { command: `brew install ${cmd}`, description: `Install ${cmd} via Homebrew (macOS)`, confidence: 0.8 },
        { command: `sudo apt-get install ${cmd}`, description: `Install ${cmd} via apt (Debian/Ubuntu)`, confidence: 0.75 },
        { command: `sudo yum install ${cmd}`, description: `Install ${cmd} via yum (RHEL/CentOS)`, confidence: 0.6 },
      ];
    },
  },

  // permission denied
  {
    pattern: /permission denied/i,
    suggestions: () => [
      { command: 'sudo !!', description: 'Re-run last command with sudo', confidence: 0.85 },
      { command: 'chmod +x <file>', description: 'Make file executable', confidence: 0.75 },
      { command: 'sudo chown $USER <file>', description: 'Take ownership of file', confidence: 0.65 },
    ],
  },

  // no such file or directory
  {
    pattern: /no such file or directory[:\s]+(\S+)|ENOENT[:\s]+no such file[^:]*:\s*'?([^'\s,]+)/i,
    suggestions: (m) => {
      const file = m[1] || m[2] || '<path>';
      return [
        { command: `ls -la ${file.includes('/') ? file.replace(/\/[^/]+$/, '/') : '.'}`, description: 'List directory contents to verify path', confidence: 0.8 },
        { command: `find . -name "${file.split('/').pop()}"`, description: 'Search for file by name', confidence: 0.75 },
      ];
    },
  },

  // port in use / EADDRINUSE
  {
    pattern: /EADDRINUSE.*:(\d+)|address already in use.*:(\d+)/i,
    suggestions: (m) => {
      const port = m[1] || m[2] || '3000';
      return [
        { command: `lsof -ti:${port} | xargs kill -9`, description: `Kill process using port ${port}`, confidence: 0.9 },
        { command: `lsof -i:${port}`, description: `List process using port ${port}`, confidence: 0.85 },
      ];
    },
  },

  // node version mismatch
  {
    pattern: /engine.*node.*incompatible|required node.*version|node.*version.*required/i,
    suggestions: () => [
      { command: 'nvm install --lts && nvm use --lts', description: 'Switch to latest LTS Node.js via nvm', confidence: 0.85 },
      { command: 'nvm ls', description: 'List installed Node.js versions', confidence: 0.7 },
      { command: 'node --version', description: 'Check current Node.js version', confidence: 0.6 },
    ],
  },

  // git merge conflict
  {
    pattern: /CONFLICT|merge conflict/i,
    suggestions: () => [
      { command: 'git status', description: 'List conflicted files', confidence: 0.95 },
      { command: 'git mergetool', description: 'Launch merge conflict resolution tool', confidence: 0.8 },
      { command: 'git diff --diff-filter=U', description: 'Show only conflicted files', confidence: 0.75 },
      { command: 'git merge --abort', description: 'Abort the merge and restore previous state', confidence: 0.65 },
    ],
  },

  // python module not found
  {
    pattern: /ModuleNotFoundError[:\s]+No module named '?([^'\s]+)/i,
    suggestions: (m) => {
      const mod = m[1] || 'package';
      return [
        { command: `pip install ${mod}`, description: `Install Python package ${mod}`, confidence: 0.9 },
        { command: `pip3 install ${mod}`, description: `Install Python 3 package ${mod}`, confidence: 0.85 },
        { command: `conda install ${mod}`, description: `Install via Conda`, confidence: 0.7 },
      ];
    },
  },

  // npm/yarn install needed
  {
    pattern: /cannot find module|module not found/i,
    suggestions: () => [
      { command: 'npm install', description: 'Install missing npm dependencies', confidence: 0.85 },
      { command: 'yarn install', description: 'Install missing yarn dependencies', confidence: 0.75 },
    ],
  },

  // disk space
  {
    pattern: /no space left on device|ENOSPC/i,
    suggestions: () => [
      { command: 'df -h', description: 'Check disk space usage', confidence: 0.95 },
      { command: 'du -sh * | sort -rh | head -20', description: 'Find largest files/dirs', confidence: 0.85 },
    ],
  },
];

// ──────────────────────────────────────────────────────────
// Public API
// ──────────────────────────────────────────────────────────

/**
 * 根据错误文本返回建议命令列表（按置信度降序）
 */
export function suggestCommands(errorText: string): CommandSuggestion[] {
  const suggestions: CommandSuggestion[] = [];

  for (const rule of RULES) {
    const match = errorText.match(rule.pattern);
    if (match) {
      suggestions.push(...rule.suggestions(match));
    }
  }

  // 去重（相同 command 保留最高置信度）
  const seen = new Map<string, CommandSuggestion>();
  for (const s of suggestions) {
    const existing = seen.get(s.command);
    if (!existing || s.confidence > existing.confidence) {
      seen.set(s.command, s);
    }
  }

  return [...seen.values()].sort((a, b) => b.confidence - a.confidence);
}

export class CommandSuggester {
  suggest(errorText: string): CommandSuggestion[] {
    return suggestCommands(errorText);
  }
}
