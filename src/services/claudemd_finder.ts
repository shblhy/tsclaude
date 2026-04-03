/**
 * ClaudeMdFinder - CLAUDE.md 文件搜索器
 * 从工作目录向上遍历查找所有 CLAUDE.md / CLAUDE.local.md 文件，
 * 模拟 Claude Code 的多层级记忆文件加载策略
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const CLAUDE_MD_NAMES = ['CLAUDE.md', 'CLAUDE.local.md'];

export class ClaudeMdFinder {
  private readonly rootBoundary: string;

  /**
   * @param rootBoundary 向上搜索的边界目录，默认为用户主目录
   */
  constructor(rootBoundary?: string) {
    this.rootBoundary = rootBoundary ? path.resolve(rootBoundary) : os.homedir();
  }

  /**
   * 从 cwd 向上遍历，收集所有存在的 CLAUDE.md / CLAUDE.local.md 路径
   * 搜索范围不超过 rootBoundary
   */
  findAll(cwd: string): string[] {
    const found: string[] = [];
    const seen = new Set<string>();

    let dir = path.resolve(cwd);
    const boundary = this.rootBoundary;

    while (true) {
      for (const name of CLAUDE_MD_NAMES) {
        const candidate = path.join(dir, name);
        if (!seen.has(candidate) && fs.existsSync(candidate)) {
          found.push(candidate);
          seen.add(candidate);
        }
      }

      // 到达边界或文件系统根目录时停止
      if (dir === boundary || dir === path.dirname(dir)) {
        break;
      }
      dir = path.dirname(dir);
    }

    // 检查全局 ~/.claude/CLAUDE.md
    const globalClaudeMd = path.join(os.homedir(), '.claude', 'CLAUDE.md');
    if (!seen.has(globalClaudeMd) && fs.existsSync(globalClaudeMd)) {
      found.push(globalClaudeMd);
      seen.add(globalClaudeMd);
    }

    return found;
  }
}
