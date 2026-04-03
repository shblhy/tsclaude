export interface AtMention {
  path: string;
  raw: string;
  startIndex: number;
  endIndex: number;
}

// Match @path where path starts with / or a word char, and does NOT follow
// another word char (to skip email addresses like user@example.com).
const MENTION_RE = /(?<![a-zA-Z0-9_])@([/\w][\w./\-]*\.\w+)/g;

export class AtMentionParser {
  extract(text: string): AtMention[] {
    const results: AtMention[] = [];
    for (const match of text.matchAll(MENTION_RE)) {
      const raw = match[0];
      const path = match[1];
      const startIndex = match.index!;
      const endIndex = startIndex + raw.length;
      results.push({ path, raw, startIndex, endIndex });
    }
    return results;
  }

  replace(text: string, contentMap: Record<string, string>): string {
    return text.replace(MENTION_RE, (raw, path) => {
      const content = contentMap[path];
      if (content === undefined) return raw;
      return `\n\`\`\`${path}\n${content}\n\`\`\`\n`;
    });
  }

  uniquePaths(mentions: AtMention[]): AtMention[] {
    const seen = new Set<string>();
    return mentions.filter((m) => {
      if (seen.has(m.path)) return false;
      seen.add(m.path);
      return true;
    });
  }
}
