/**
 * 第5层：基础设施层 - Memory Store（持久记忆）
 *
 * 对应 Claude Code 的 memory 机制
 * 将用户偏好、反馈、项目上下文等信息持久化到 ~/.tsclaude/memory/ 目录
 *
 * 记忆类型（对应 Claude Code 的 memoryTypes.ts）：
 * - user:      用户角色、偏好、知识背景
 * - feedback:  用户对工作方式的反馈和纠正
 * - project:   项目上下文、目标、进展
 * - reference: 外部系统资源指针
 *
 * 存储格式：带 YAML frontmatter 的 markdown 文件
 * 索引文件：MEMORY.md（列出所有记忆的摘要）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';

export type MemoryType = 'user' | 'feedback' | 'project' | 'reference';

export interface MemoryEntry {
  id: string;
  name: string;
  description: string;
  type: MemoryType;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaveMemoryInput {
  name: string;
  description: string;
  type: MemoryType;
  content: string;
}

export interface UpdateMemoryInput {
  name?: string;
  description?: string;
  type?: MemoryType;
  content?: string;
}

export class MemoryStore {
  private dir: string;

  constructor(memoryDir: string) {
    this.dir = memoryDir;
    if (!fs.existsSync(this.dir)) {
      fs.mkdirSync(this.dir, { recursive: true });
    }
  }

  /** 保存新记忆，返回 id */
  save(input: SaveMemoryInput): string {
    const id = crypto.randomUUID().slice(0, 8);
    const now = new Date().toISOString();
    const entry: MemoryEntry = {
      id,
      name: input.name,
      description: input.description,
      type: input.type,
      content: input.content,
      createdAt: now,
      updatedAt: now,
    };
    this.writeEntry(entry);
    this.rebuildIndex();
    return id;
  }

  /** 读取记忆 */
  get(id: string): MemoryEntry | null {
    const filePath = path.join(this.dir, `${id}.md`);
    if (!fs.existsSync(filePath)) return null;
    try {
      return this.parseFile(filePath, id);
    } catch {
      return null;
    }
  }

  /** 列出所有记忆，可按类型过滤 */
  list(type?: MemoryType): MemoryEntry[] {
    const entries: MemoryEntry[] = [];
    try {
      const files = fs.readdirSync(this.dir).filter(f => f.endsWith('.md') && f !== 'MEMORY.md');
      for (const file of files) {
        const id = file.replace('.md', '');
        const entry = this.get(id);
        if (entry) {
          if (!type || entry.type === type) {
            entries.push(entry);
          }
        }
      }
    } catch { /* dir error */ }
    return entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  /** 更新记忆 */
  update(id: string, input: UpdateMemoryInput): boolean {
    const entry = this.get(id);
    if (!entry) return false;

    if (input.name !== undefined) entry.name = input.name;
    if (input.description !== undefined) entry.description = input.description;
    if (input.type !== undefined) entry.type = input.type;
    if (input.content !== undefined) entry.content = input.content;
    entry.updatedAt = new Date().toISOString();

    this.writeEntry(entry);
    this.rebuildIndex();
    return true;
  }

  /** 删除记忆 */
  remove(id: string): boolean {
    const filePath = path.join(this.dir, `${id}.md`);
    if (!fs.existsSync(filePath)) return false;
    fs.unlinkSync(filePath);
    this.rebuildIndex();
    return true;
  }

  /** 搜索记忆（在 name、description、content 中匹配关键词） */
  search(keyword: string): MemoryEntry[] {
    const lower = keyword.toLowerCase();
    return this.list().filter(e =>
      e.name.toLowerCase().includes(lower) ||
      e.description.toLowerCase().includes(lower) ||
      e.content.toLowerCase().includes(lower)
    );
  }

  /** 构建用于 system prompt 的记忆摘要段 */
  buildSystemPromptSection(): string {
    const entries = this.list();
    if (entries.length === 0) return '';

    const lines = ['# 持久记忆', ''];
    for (const e of entries) {
      lines.push(`## [${e.type}] ${e.name}`);
      lines.push(e.content);
      lines.push('');
    }
    return lines.join('\n');
  }

  /** 写入单条记忆文件 */
  private writeEntry(entry: MemoryEntry): void {
    const filePath = path.join(this.dir, `${entry.id}.md`);
    const frontmatter = [
      '---',
      `name: ${this.yamlEscape(entry.name)}`,
      `description: ${this.yamlEscape(entry.description)}`,
      `type: ${entry.type}`,
      `createdAt: ${entry.createdAt}`,
      `updatedAt: ${entry.updatedAt}`,
      '---',
    ].join('\n');
    fs.writeFileSync(filePath, `${frontmatter}\n\n${entry.content}\n`, 'utf-8');
  }

  /** 解析带 frontmatter 的 markdown 文件 */
  private parseFile(filePath: string, id: string): MemoryEntry | null {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/);
    if (!fmMatch) return null;

    const fmBlock = fmMatch[1];
    const content = fmMatch[2].trimEnd();
    const fm = this.parseFrontmatter(fmBlock);

    return {
      id,
      name: fm.name || '',
      description: fm.description || '',
      type: (fm.type as MemoryType) || 'user',
      content,
      createdAt: fm.createdAt || '',
      updatedAt: fm.updatedAt || '',
    };
  }

  /** 简单 YAML frontmatter 解析 */
  private parseFrontmatter(block: string): Record<string, string> {
    const result: Record<string, string> = {};
    for (const line of block.split('\n')) {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const key = line.slice(0, colonIdx).trim();
      let value = line.slice(colonIdx + 1).trim();
      // 去除引号并还原转义
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1).replace(/\\"/g, '"');
      }
      result[key] = value;
    }
    return result;
  }

  /** YAML 值转义 */
  private yamlEscape(value: string): string {
    if (value.includes(':') || value.includes('"') || value.includes("'") || value.includes('#')) {
      return `"${value.replace(/"/g, '\\"')}"`;
    }
    return value;
  }

  /** 重建 MEMORY.md 索引 */
  private rebuildIndex(): void {
    const entries = this.list();
    const indexPath = path.join(this.dir, 'MEMORY.md');
    if (entries.length === 0) {
      if (fs.existsSync(indexPath)) fs.unlinkSync(indexPath);
      return;
    }

    const lines = ['# Memory Index', ''];
    for (const e of entries) {
      lines.push(`- [${e.name}](${e.id}.md) — ${e.description}`);
    }
    lines.push('');
    fs.writeFileSync(indexPath, lines.join('\n'), 'utf-8');
  }
}
