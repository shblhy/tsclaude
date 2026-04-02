/**
 * 第3层：服务层 - CLAUDE.md 层次加载器
 *
 * 对应 Claude Code 的 src/utils/claudemd.ts
 *
 * 文件加载顺序（低优先级在前，高优先级在后）：
 * 1. User memory (~/.claude/CLAUDE.md) - 用户全局指令
 * 2. Project memory - 从根目录到 cwd 逐级加载：
 *    - CLAUDE.md                 项目指令（可提交到仓库）
 *    - .claude/CLAUDE.md         项目指令（隐藏目录）
 *    - .claude/rules/*.md        规则文件（按文件名排序）
 * 3. Local memory (CLAUDE.local.md) - 私有项目指令（不提交到仓库）
 *
 * 越后加载的优先级越高，模型会更关注。
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export interface ClaudeMdEntry {
  /** 文件内容 */
  content: string;
  /** 来源文件路径 */
  source: string;
  /** 类型：user / project / local / rules */
  type: 'user' | 'project' | 'local' | 'rules';
}

/**
 * 从单个目录收集所有 CLAUDE.md 相关文件
 * 返回按优先级排序的条目（低优先级在前）
 */
function collectFromDir(dir: string): ClaudeMdEntry[] {
  const entries: ClaudeMdEntry[] = [];

  // 1. CLAUDE.md（项目根目录）
  const mainFile = path.join(dir, 'CLAUDE.md');
  const mainContent = safeReadFile(mainFile);
  if (mainContent) {
    entries.push({ content: mainContent, source: mainFile, type: 'project' });
  }

  // 2. .claude/CLAUDE.md
  const dotClaudeFile = path.join(dir, '.claude', 'CLAUDE.md');
  const dotClaudeContent = safeReadFile(dotClaudeFile);
  if (dotClaudeContent) {
    entries.push({ content: dotClaudeContent, source: dotClaudeFile, type: 'project' });
  }

  // 3. .claude/rules/*.md（按文件名排序）
  const rulesDir = path.join(dir, '.claude', 'rules');
  try {
    const ruleFiles = fs.readdirSync(rulesDir)
      .filter(f => f.endsWith('.md'))
      .sort();
    for (const f of ruleFiles) {
      const rulePath = path.join(rulesDir, f);
      const ruleContent = safeReadFile(rulePath);
      if (ruleContent) {
        entries.push({ content: ruleContent, source: rulePath, type: 'rules' });
      }
    }
  } catch { /* rules 目录不存在 */ }

  // 4. CLAUDE.local.md（私有指令，最高优先级）
  const localFile = path.join(dir, 'CLAUDE.local.md');
  const localContent = safeReadFile(localFile);
  if (localContent) {
    entries.push({ content: localContent, source: localFile, type: 'local' });
  }

  return entries;
}

/**
 * 安全读取文件，返回 trimmed 内容或 null
 */
function safeReadFile(filePath: string): string | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8').trim();
    return content || null;
  } catch {
    return null;
  }
}

/**
 * 收集从 cwd 到根目录路径上所有 CLAUDE.md 相关文件
 * 返回按优先级排序的条目（低优先级在前，高优先级在后）
 *
 * 加载顺序：
 * 1. 用户级 ~/.claude/CLAUDE.md
 * 2. 从根目录到 cwd 逐级加载项目文件
 */
export function loadClaudeMdChain(cwd: string): ClaudeMdEntry[] {
  const allEntries: ClaudeMdEntry[] = [];

  // 1. 用户级 CLAUDE.md（最低优先级）
  const userClaudeDir = path.join(os.homedir(), '.claude');
  const userFile = path.join(userClaudeDir, 'CLAUDE.md');
  const userContent = safeReadFile(userFile);
  if (userContent) {
    allEntries.push({ content: userContent, source: userFile, type: 'user' });
  }

  // 2. 收集从根到 cwd 的目录链
  const dirs: string[] = [];
  let dir = path.resolve(cwd);
  while (true) {
    dirs.push(dir);
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  // 反转：从根目录开始（低优先级），到 cwd（高优先级）
  dirs.reverse();

  // 3. 逐级收集
  for (const d of dirs) {
    const entries = collectFromDir(d);
    allEntries.push(...entries);
  }

  return allEntries;
}

/**
 * 将 CLAUDE.md 链合并为系统提示词片段
 */
export function buildClaudeMdPrompt(cwd: string): string {
  const chain = loadClaudeMdChain(cwd);
  if (chain.length === 0) return '';

  const TYPE_LABELS: Record<ClaudeMdEntry['type'], string> = {
    user: 'user instructions',
    project: 'project instructions, checked into the codebase',
    local: "user's private project instructions, not checked in",
    rules: 'project rules',
  };

  return chain
    .map(entry => {
      const label = TYPE_LABELS[entry.type];
      const relSource = entry.source;
      return `Contents of ${relSource} (${label}):\n\n${entry.content}`;
    })
    .join('\n\n');
}
