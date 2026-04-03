/**
 * SkillFrontmatterParser - 技能 Markdown frontmatter 专用解析器
 *
 * 解析 skill.md 文件中的 YAML-lite frontmatter 头部，
 * 提取技能元数据（name、description、triggers 等），
 * 对应 Claude Code skills 系统中的 skill frontmatter 处理逻辑。
 */

export interface SkillMeta {
  name?: string;
  description?: string;
  version?: string;
  author?: string;
  triggers?: string[];
  [key: string]: string | string[] | undefined;
}

export interface ParsedSkill {
  name?: string;
  description?: string;
  version?: string;
  author?: string;
  triggers?: string[];
  body: string;
}

const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

export class SkillFrontmatterParser {
  /** 解析完整 skill.md 内容，返回元数据 + body */
  parse(content: string): ParsedSkill {
    const match = content.match(FRONTMATTER_RE);
    if (!match) {
      return { body: content };
    }

    const raw = match[1];
    const body = match[2].trim();
    const meta = this.parseYamlLite(raw);

    return {
      name: meta.name as string | undefined,
      description: meta.description as string | undefined,
      version: meta.version as string | undefined,
      author: meta.author as string | undefined,
      triggers: meta.triggers as string[] | undefined,
      body,
    };
  }

  /** 检测内容是否包含 frontmatter */
  hasFrontmatter(content: string): boolean {
    return FRONTMATTER_RE.test(content);
  }

  /** 提取单个字段值，不存在返回 null */
  extractField(content: string, field: string): string | null {
    const parsed = this.parse(content);
    const val = (parsed as Record<string, unknown>)[field];
    if (val === undefined || val === null) return null;
    if (typeof val === 'string') return val;
    return String(val);
  }

  /** 将元数据和 body 序列化为 skill.md 格式 */
  serialize(meta: SkillMeta, body: string): string {
    const lines: string[] = ['---'];
    for (const [key, value] of Object.entries(meta)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        lines.push(`${key}:`);
        for (const item of value) {
          lines.push(`  - ${item}`);
        }
      } else {
        lines.push(`${key}: ${value}`);
      }
    }
    lines.push('---');
    lines.push(body);
    return lines.join('\n');
  }

  /** 简易 YAML 解析，仅支持字符串和字符串列表 */
  private parseYamlLite(raw: string): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    const lines = raw.split('\n');
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) { i++; continue; }

      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim();

      if (value === '') {
        const items: string[] = [];
        i++;
        while (i < lines.length && /^\s{2}-\s/.test(lines[i])) {
          items.push(lines[i].replace(/^\s{2}-\s/, '').trim());
          i++;
        }
        result[key] = items;
      } else {
        result[key] = value;
        i++;
      }
    }

    return result;
  }
}
