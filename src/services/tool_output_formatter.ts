/**
 * ToolOutputFormatter - 工具输出格式化器
 *
 * 格式化各种工具调用的输出，用于 UI 展示
 */

type BashOutput = {
  stdout: string;
  stderr?: string;
  exitCode: number;
};

type BashFormatOptions = {
  maxLines?: number;
  lineNumbers?: boolean;
};

type FileContentOutput = {
  path: string;
  content: string;
  language?: string;
};

type SearchResult = {
  path: string;
  line: number;
  content: string;
};

export class ToolOutputFormatter {
  bash(output: BashOutput, opts: BashFormatOptions = {}): string {
    const { maxLines, lineNumbers } = opts;
    const parts: string[] = [];

    if (output.stdout) {
      let lines = output.stdout.split('\n');
      let truncatedCount = 0;

      if (maxLines !== undefined && lines.length > maxLines) {
        truncatedCount = lines.length - maxLines;
        lines = lines.slice(0, maxLines);
      }

      if (lineNumbers) {
        lines = lines.map((l, i) => `${i + 1}  ${l}`);
      }

      parts.push(lines.join('\n'));

      if (truncatedCount > 0) {
        parts.push(`... (${truncatedCount} more lines truncated)`);
      }
    }

    if (output.stderr) {
      parts.push(`stderr: ${output.stderr}`);
    }

    if (output.exitCode !== 0) {
      parts.push(`exit code: ${output.exitCode}`);
    }

    return parts.join('\n');
  }

  fileContent(output: FileContentOutput): string {
    const lang = output.language ?? '';
    return `// ${output.path}\n\`\`\`${lang}\n${output.content}\n\`\`\``;
  }

  json(output: { data: unknown }): string {
    return JSON.stringify(output.data, null, 2);
  }

  error(output: { message: string; code?: string }): string {
    const codeStr = output.code ? ` [${output.code}]` : '';
    return `Error${codeStr}: ${output.message}`;
  }

  searchResults(results: SearchResult[]): string {
    return results
      .map(r => `${r.path}:${r.line}: ${r.content}`)
      .join('\n');
  }
}
