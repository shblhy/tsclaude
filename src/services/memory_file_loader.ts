/**
 * MemoryFileLoader - 记忆文件加载器
 * 从 .claude/memory/ 等目录加载 .md 格式的记忆文件，
 * 对应 Claude Code 多层次记忆系统中的项目/全局记忆层
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface MemoryFile {
  name: string;
  path: string;
  content: string;
}

export class MemoryFileLoader {
  private _totalFiles: number = 0;

  /**
   * 从指定目录加载所有 .md 文件
   */
  loadDirectory(dir: string): MemoryFile[] {
    if (!fs.existsSync(dir)) return [];

    const files: MemoryFile[] = [];
    const entries = fs.readdirSync(dir);

    for (const entry of entries) {
      if (!entry.endsWith('.md')) continue;
      const filePath = path.join(dir, entry);
      const stat = fs.statSync(filePath);
      if (!stat.isFile()) continue;
      const content = fs.readFileSync(filePath, 'utf-8');
      files.push({ name: entry, path: filePath, content });
    }

    this._totalFiles = files.length;
    return files;
  }

  /**
   * 合并多个目录下的记忆文件内容为单一字符串
   * 每个文件以文件名作为段标题
   */
  combineContent(dirs: string[]): string {
    const parts: string[] = [];

    for (const dir of dirs) {
      const files = this.loadDirectory(dir);
      for (const file of files) {
        parts.push(`<!-- ${file.name} -->\n${file.content}`);
      }
    }

    return parts.join('\n\n');
  }

  /**
   * 最近一次 loadDirectory 加载的文件数量
   */
  get totalFiles(): number {
    return this._totalFiles;
  }
}
