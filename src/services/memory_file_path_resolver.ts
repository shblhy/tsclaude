import path from 'node:path';

export type MemoryScope = 'project' | 'global' | 'unknown';

export interface ParsedMemoryPath {
  scope: MemoryScope;
  fileName: string;
  fullPath: string;
}

export class MemoryFilePathResolver {
  constructor(private homeDir: string) {}

  resolveProjectMemoryDir(projectDir: string): string {
    return path.join(projectDir, '.claude', 'memory');
  }

  resolveGlobalMemoryDir(): string {
    return path.join(this.homeDir, '.claude', 'memory');
  }

  resolveClaudeMdPaths(projectDir: string): string[] {
    return [
      path.join(projectDir, 'CLAUDE.md'),
      path.join(projectDir, 'CLAUDE.local.md'),
      path.join(this.homeDir, 'CLAUDE.md'),
      path.join(this.homeDir, '.claude', 'CLAUDE.md'),
    ];
  }

  isMemoryFile(filePath: string): boolean {
    if (!filePath.endsWith('.md')) return false;
    return filePath.includes('/.claude/memory/');
  }

  resolveMemoryFileName(name: string): string {
    return name.endsWith('.md') ? name : `${name}.md`;
  }

  parseMemoryPath(filePath: string): ParsedMemoryPath {
    const fileName = path.basename(filePath);
    const globalMemDir = this.resolveGlobalMemoryDir();
    if (filePath.startsWith(globalMemDir)) {
      return { scope: 'global', fileName, fullPath: filePath };
    }
    if (filePath.includes('/.claude/memory/')) {
      return { scope: 'project', fileName, fullPath: filePath };
    }
    return { scope: 'unknown', fileName, fullPath: filePath };
  }
}
