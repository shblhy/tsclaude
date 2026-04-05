/**
 * SkillTool - 执行用户定义的技能
 *
 * 对应 Claude Code 的 SkillTool
 * 加载和执行 ~/.claude/skills/ 目录下的技能
 */
import type { Tool, ToolResult } from './base.js';
import { promises as fs } from 'fs';
import { join } from 'path';

export interface SkillInput {
  skill: string;
  args?: string;
}

export interface SkillOutput {
  success: boolean;
  skillName: string;
  content: string;
}

export interface SkillMetadata {
  name: string;
  description?: string;
  version?: string;
  author?: string;
}

export interface Skill {
  name: string;
  path: string;
  metadata: SkillMetadata;
  content: string;
}

export class SkillTool implements Tool {
  readonly name = 'Skill';
  readonly description = 'Execute a user-defined skill from the skills directory. Skills are reusable workflows defined in markdown files.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      skill: {
        type: 'string' as const,
        description: 'Name of the skill to execute.',
      },
      args: {
        type: 'string' as const,
        description: 'Optional arguments to pass to the skill.',
      },
    },
    required: ['skill' as const],
  };

  private skillsCache: Skill[] | null = null;

  constructor(private skillsDir: string) {}

  isReadOnly(): boolean {
    return true;
  }

  isConcurrencySafe(): boolean {
    return true;
  }

  /**
   * 解析 frontmatter
   */
  private parseFrontmatter(content: string): { metadata: SkillMetadata; body: string } {
    const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (!match) {
      return {
        metadata: { name: 'unknown' },
        body: content,
      };
    }

    const [, frontmatter, body] = match;
    const metadata: SkillMetadata = { name: 'unknown' };

    // 简单解析 YAML frontmatter
    for (const line of frontmatter.split('\n')) {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length > 0) {
        const value = valueParts.join(':').trim();
        const trimmedKey = key.trim() as keyof SkillMetadata;
        if (trimmedKey === 'name' || trimmedKey === 'description' || trimmedKey === 'version' || trimmedKey === 'author') {
          (metadata[trimmedKey] as string) = value;
        }
      }
    }

    return { metadata, body };
  }

  /**
   * 加载所有技能
   */
  async loadSkills(): Promise<Skill[]> {
    if (this.skillsCache) {
      return this.skillsCache;
    }

    const skills: Skill[] = [];

    try {
      const entries = await fs.readdir(this.skillsDir, { withFileTypes: true });

      for (const entry of entries) {
        if (!entry.isDirectory()) continue;

        const skillPath = join(this.skillsDir, entry.name, 'skill.md');
        try {
          const content = await fs.readFile(skillPath, 'utf-8');
          const { metadata, body } = this.parseFrontmatter(content);

          skills.push({
            name: metadata.name || entry.name,
            path: skillPath,
            metadata,
            content: body,
          });
        } catch (error) {
          // 跳过无法读取的技能
          continue;
        }
      }
    } catch (error) {
      // 技能目录不存在或无法访问
      return [];
    }

    this.skillsCache = skills;
    return skills;
  }

  /**
   * 查找技能
   */
  private async findSkill(name: string): Promise<Skill | null> {
    const skills = await this.loadSkills();
    return skills.find(s => s.name === name) || null;
  }

  async execute(input: Record<string, unknown>): Promise<ToolResult> {
    const { skill, args } = input as SkillInput;

    try {
      const skillObj = await this.findSkill(skill);

      if (!skillObj) {
        return {
          content: JSON.stringify({ error: `Skill "${skill}" not found` }),
          isError: true,
        };
      }

      // 构建技能内容
      let content = skillObj.content;

      // 如果有参数，添加到内容中
      if (args) {
        content = `${content}\n\n## Arguments\n\n${args}`;
      }

      // 添加技能目录信息
      const skillDir = join(this.skillsDir, skillObj.name);
      content = `Base directory for this skill: ${skillDir}\n\n${content}`;

      const output: SkillOutput = {
        success: true,
        skillName: skillObj.name,
        content,
      };

      return {
        content: JSON.stringify(output),
        isError: false,
      };
    } catch (error) {
      return {
        content: JSON.stringify({ error: (error as Error).message }),
        isError: true,
      };
    }
  }

  /**
   * 清除技能缓存
   */
  clearCache(): void {
    this.skillsCache = null;
  }
}
