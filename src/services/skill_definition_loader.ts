/**
 * SkillDefinitionLoader - 技能定义文件加载器
 * 解析 ~/.claude/skills/{name}/skill.md 中的 frontmatter 元数据和技能内容
 */

export interface SkillDefinition {
  name: string;
  description: string;
  version?: string;
  author?: string;
  triggers: string[];
  body: string;
}

export type SkillIndex = Map<string, SkillDefinition>;

export class SkillDefinitionLoader {
  /**
   * 解析 skill.md 文件内容，提取 frontmatter 和 body
   */
  parseSkillContent(skillId: string, content: string): SkillDefinition {
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

    if (!frontmatterMatch) {
      return {
        name: skillId,
        description: '',
        triggers: [],
        body: content.trim(),
      };
    }

    const frontmatterRaw = frontmatterMatch[1];
    const body = frontmatterMatch[2].trim();
    const meta = this.parseFrontmatter(frontmatterRaw);

    const name = (meta['name'] as string) || skillId;
    const description = (meta['description'] as string) || '';
    const version = meta['version'] as string | undefined;
    const author = meta['author'] as string | undefined;

    let triggers: string[] = [];
    const rawTriggers = meta['triggers'];
    if (Array.isArray(rawTriggers)) {
      triggers = rawTriggers as string[];
    }

    // 默认 trigger：/name
    if (triggers.length === 0) {
      triggers = [`/${name}`];
    }

    return { name, description, version, author, triggers, body };
  }

  /**
   * 简单的 YAML-lite frontmatter 解析（仅支持字符串和字符串列表）
   */
  private parseFrontmatter(raw: string): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    const lines = raw.split('\n');
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) {
        i++;
        continue;
      }

      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim();

      if (value === '') {
        // 可能是列表
        const listItems: string[] = [];
        i++;
        while (i < lines.length && lines[i].startsWith('  - ')) {
          listItems.push(lines[i].slice(4).trim());
          i++;
        }
        result[key] = listItems;
      } else {
        result[key] = value;
        i++;
      }
    }

    return result;
  }

  /**
   * 构建技能索引：name → SkillDefinition
   */
  buildIndex(skills: SkillDefinition[]): SkillIndex {
    const index: SkillIndex = new Map();
    for (const skill of skills) {
      index.set(skill.name, skill);
    }
    return index;
  }

  /**
   * 通过 trigger 命令查找技能
   */
  findByTrigger(index: SkillIndex, trigger: string): SkillDefinition | undefined {
    for (const skill of index.values()) {
      if (skill.triggers.includes(trigger)) {
        return skill;
      }
    }
    return undefined;
  }

  /**
   * 列出所有已注册的 trigger 命令
   */
  listTriggers(index: SkillIndex): string[] {
    const triggers: string[] = [];
    for (const skill of index.values()) {
      triggers.push(...skill.triggers);
    }
    return triggers;
  }
}
