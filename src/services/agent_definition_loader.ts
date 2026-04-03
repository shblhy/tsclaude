/**
 * 第3层：服务层 - Agent 定义加载器
 *
 * 对应 Claude Code 的 .claude/agents/ 目录中 Agent 定义加载
 * 从 Markdown frontmatter 中解析 Agent 配置
 */

export interface AgentDefinition {
  name?: string;
  description?: string;
  model?: string;
  mode?: string;
  isolation?: string;
  body: string;
}

export class AgentDefinitionLoader {
  private static readonly FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

  parse(content: string): AgentDefinition {
    const match = AgentDefinitionLoader.FRONTMATTER_PATTERN.exec(content);
    if (!match) {
      return { body: content };
    }

    const frontmatterText = match[1];
    const body = match[2] ?? '';
    const fields = this.parseFrontmatter(frontmatterText);

    return {
      name: fields['name'],
      description: fields['description'],
      model: fields['model'],
      mode: fields['mode'],
      isolation: fields['isolation'],
      body,
    };
  }

  isValid(def: AgentDefinition): boolean {
    return !!def.name && !!def.description;
  }

  getAgentNames(defs: AgentDefinition[]): string[] {
    return defs.map(d => d.name).filter((n): n is string => !!n);
  }

  findByName(defs: AgentDefinition[], name: string): AgentDefinition | null {
    return defs.find(d => d.name === name) ?? null;
  }

  private parseFrontmatter(text: string): Record<string, string> {
    const result: Record<string, string> = {};
    for (const line of text.split('\n')) {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        const key = line.slice(0, colonIdx).trim();
        const value = line.slice(colonIdx + 1).trim();
        result[key] = value;
      }
    }
    return result;
  }
}
