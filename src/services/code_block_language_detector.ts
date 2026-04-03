export interface CodeBlock {
  language: string | null;
  code: string;
}

const FENCED_BLOCK_RE = /^```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/gm;

const HEURISTICS: Array<{ language: string; test: (code: string) => boolean }> = [
  { language: "bash", test: c => /^#!\/bin\/(bash|sh)/.test(c.trimStart()) },
  { language: "json", test: c => /^\s*[\[{]/.test(c) && /["}\]]/.test(c) },
  { language: "typescript", test: c => /:\s*(string|number|boolean|void|any)\b/.test(c) || /interface\s+\w+/.test(c) },
  { language: "python", test: c => /\bdef\s+\w+\s*\(/.test(c) || /\bimport\s+\w/.test(c) || /\bprint\s*\(/.test(c) },
  { language: "javascript", test: c => /\b(const|let|var)\s+\w+\s*=/.test(c) || /=>\s*[{(]/.test(c) || /console\.log/.test(c) },
];

export class CodeBlockLanguageDetector {
  detect(markdown: string): string | null {
    const match = /^```([a-zA-Z0-9_+-]+)\n/.exec(markdown.trimStart());
    return match ? match[1] : null;
  }

  detectByHeuristic(code: string): string | null {
    for (const { language, test } of HEURISTICS) {
      if (test(code)) return language;
    }
    return null;
  }

  extractAll(text: string): CodeBlock[] {
    const blocks: CodeBlock[] = [];
    const re = new RegExp(FENCED_BLOCK_RE.source, "gm");
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const label = match[1] || null;
      const code = match[2];
      const language = label || this.detectByHeuristic(code);
      blocks.push({ language, code });
    }
    return blocks;
  }

  blockCount(text: string): number {
    return this.extractAll(text).length;
  }
}
