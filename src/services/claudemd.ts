/**
 * 第3层：服务层 - CLAUDE.md 加载器
 *
 * 对应 Claude Code 的 claudeMd 上下文系统
 * 自动加载 cwd 及其父目录链中的 CLAUDE.md 文件
 * 优先级：越靠近项目目录的越优先（后加载，可覆盖父级）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * 收集从 cwd 到根目录路径上所有 CLAUDE.md 的内容
 * 返回按从根到项目目录的顺序排列的片段（父级在前，项目级在后）
 */
export function loadClaudeMdChain(cwd: string): string[] {
  const files: string[] = [];
  let dir = path.resolve(cwd);

  // 向上遍历目录树
  while (true) {
    const candidate = path.join(dir, 'CLAUDE.md');
    if (fs.existsSync(candidate)) {
      try {
        const content = fs.readFileSync(candidate, 'utf-8').trim();
        if (content) {
          files.push(content);
        }
      } catch { /* 读取失败跳过 */ }
    }
    const parent = path.dirname(dir);
    if (parent === dir) break; // 到根目录了
    dir = parent;
  }

  // 反转：根目录的在前，项目目录的在后（后加载的优先级更高）
  return files.reverse();
}

/**
 * 将 CLAUDE.md 链合并为系统提示词片段
 */
export function buildClaudeMdPrompt(cwd: string): string {
  const chain = loadClaudeMdChain(cwd);
  if (chain.length === 0) return '';
  return chain.map((c, i) => `[CLAUDE.md #${i + 1}]\n${c}`).join('\n\n');
}
