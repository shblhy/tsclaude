/**
 * 第3层：业务逻辑层 - 上下文建议引擎
 *
 * 对应 Claude Code 的 ContextSuggestions.tsx 功能。
 * 分析用户 prompt，推断哪些上下文信息有助于回答。
 * 返回建议操作列表（读文件、列目录、运行命令等）。
 */

export const enum SuggestionType {
  ReadFile = 'read_file',
  ListDir = 'list_dir',
  GitDiff = 'git_diff',
  GitLog = 'git_log',
  RunCommand = 'run_command',
}

export interface ContextSuggestion {
  type: SuggestionType;
  /** 文件或目录路径（ReadFile/ListDir） */
  path?: string;
  /** 可执行命令（RunCommand） */
  command?: string;
  description: string;
}

/** 文件路径模式：匹配 path/to/file.ext */
const FILE_PATH_RE = /\b([\w./\-]+\.\w{1,6})\b/g;

/** CLAUDE.md 相关关键词 */
const CLAUDE_MD_RE = /claude\.md|claudemd/i;

/** 变更 / diff 关键词 */
const GIT_DIFF_RE = /\b(changed?|diff|diff|修改|变更|what changed|recent changes)\b/i;

/** 历史记录关键词 */
const GIT_LOG_RE = /\b(commit|history|log|提交|历史)\b/i;

/** 目录结构关键词 */
const LIST_DIR_RE = /\b(structure|layout|files|project structure|目录|项目结构|show me the)\b/i;

/** 测试相关关键词 */
const RUN_TEST_RE = /\b(test|tests|spec|run test|测试)\b/i;

export class ContextSuggestionEngine {
  /**
   * 分析 prompt，返回有助于理解上下文的建议操作列表。
   */
  suggest(prompt: string): ContextSuggestion[] {
    const suggestions: ContextSuggestion[] = [];
    const seen = new Set<string>();

    const add = (s: ContextSuggestion) => {
      const key = `${s.type}:${s.path ?? s.command ?? ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        suggestions.push(s);
      }
    };

    // 优先：CLAUDE.md 提及
    if (CLAUDE_MD_RE.test(prompt)) {
      add({
        type: SuggestionType.ReadFile,
        path: 'CLAUDE.md',
        description: '读取项目 CLAUDE.md 了解开发规范',
      });
    }

    // 文件路径提取
    const fileMatches = [...prompt.matchAll(FILE_PATH_RE)];
    for (const m of fileMatches) {
      const path = m[1];
      if (path.toLowerCase() !== 'claude.md') {
        add({
          type: SuggestionType.ReadFile,
          path,
          description: `读取文件 ${path}`,
        });
      }
    }

    // Git diff
    if (GIT_DIFF_RE.test(prompt)) {
      add({
        type: SuggestionType.GitDiff,
        command: 'git diff HEAD~1',
        description: '查看最近代码变更',
      });
    }

    // Git log
    if (GIT_LOG_RE.test(prompt)) {
      add({
        type: SuggestionType.GitLog,
        command: 'git log --oneline -20',
        description: '查看提交历史',
      });
    }

    // 目录结构
    if (LIST_DIR_RE.test(prompt)) {
      add({
        type: SuggestionType.ListDir,
        path: '.',
        description: '列出当前目录结构',
      });
    }

    // 运行测试
    if (RUN_TEST_RE.test(prompt)) {
      add({
        type: SuggestionType.RunCommand,
        command: 'npm test',
        description: '运行测试套件',
      });
    }

    return suggestions;
  }
}
