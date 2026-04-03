/**
 * 第3层：业务逻辑层 - CompactSummaryExtractor
 *
 * 核心职责：
 * - 从 Auto Compact 生成的对话摘要中提取结构化信息
 * - 提取：任务描述、关键文件列表、当前状态、操作项目、章节标题
 * - 提供字数统计
 */

export interface ExtractedSummary {
  task: string | undefined;
  keyFiles: string[];
  currentState: string | undefined;
  actionItems: string[];
  sections: string[];
  wordCount: number;
}

// Matches file paths: absolute /foo/bar.ts, relative src/bar.ts, and simple README.md
const FILE_PATH_PATTERN = /(?:^|\s|-\s|:\s)((?:\/[\w./\-_]+\.[\w]+|[\w./\-_]+\.(?:ts|js|py|go|rs|md|json|yaml|yml|toml|sh|txt))\b)/gm;

export class CompactSummaryExtractor {
  /**
   * 从摘要文本中提取结构化数据
   */
  extract(text: string): ExtractedSummary {
    if (!text.trim()) {
      return { task: undefined, keyFiles: [], currentState: undefined, actionItems: [], sections: [], wordCount: 0 };
    }

    const sections = this.extractSections(text);
    const sectionMap = this.buildSectionMap(text, sections);

    return {
      task: this.extractTask(sectionMap),
      keyFiles: this.extractKeyFiles(text),
      currentState: this.extractCurrentState(sectionMap),
      actionItems: this.extractActionItems(text),
      sections,
      wordCount: this.countWords(text),
    };
  }

  private extractSections(text: string): string[] {
    const sections: string[] = [];
    const lines = text.split('\n');
    for (const line of lines) {
      const match = line.match(/^#{1,3}\s+(.+)/);
      if (match) sections.push(match[1]!.trim());
    }
    return sections;
  }

  private buildSectionMap(text: string, sections: string[]): Map<string, string> {
    const map = new Map<string, string>();
    const headingPattern = /^#{1,3}\s+(.+)/m;
    const parts = text.split(/^#{1,3}\s+.+$/m);

    let i = 0;
    for (const part of parts.slice(1)) {
      if (i < sections.length) {
        map.set(sections[i]!.toLowerCase(), part.trim());
        i++;
      }
    }
    return map;
  }

  private extractTask(sectionMap: Map<string, string>): string | undefined {
    for (const [key, value] of sectionMap) {
      if (key.includes('task') || key.includes('goal') || key.includes('objective')) {
        return value.split('\n')[0]?.trim() || undefined;
      }
    }
    return undefined;
  }

  private extractCurrentState(sectionMap: Map<string, string>): string | undefined {
    for (const [key, value] of sectionMap) {
      if (key.includes('state') || key.includes('status') || key.includes('current')) {
        return value.split('\n')[0]?.trim() || undefined;
      }
    }
    return undefined;
  }

  private extractKeyFiles(text: string): string[] {
    const files = new Set<string>();
    FILE_PATH_PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = FILE_PATH_PATTERN.exec(text)) !== null) {
      const file = match[1]!.trim();
      if (file) files.add(file);
    }
    return Array.from(files);
  }

  private extractActionItems(text: string): string[] {
    const items: string[] = [];
    const lines = text.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.match(/^[-*]\s+\S/) && !trimmed.match(/^[-*]\s+\//)) {
        items.push(trimmed.replace(/^[-*]\s+/, ''));
      }
    }
    return items;
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(w => w.length > 0).length;
  }
}
