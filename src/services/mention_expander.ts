/**
 * 第3层：业务逻辑层 - @mention 文件附件展开
 *
 * 对应 Claude Code 的 extractAtMentionedFiles / processAtMentionedFiles
 *
 * 功能：
 * - 解析用户输入中的 @file / @dir/ / @"quoted path" 语法
 * - 支持行范围 @file#L10-20
 * - 读取文件内容并附加到提示词
 * - 目录则列出文件列表
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

/** 从用户输入中提取 @mention 路径列表（去重） */
export function extractMentions(input: string): string[] {
  const mentions: string[] = [];
  // Match @"quoted path" or @path (not preceded by word char to exclude emails)
  const regex = /(?:^|(?<=\s))@(?:"([^"]+)"|([^\s,;'"]+))/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(input)) !== null) {
    const p = m[1] ?? m[2];
    if (p && !mentions.includes(p)) {
      mentions.push(p);
    }
  }
  return mentions;
}

/** 解析 mention 路径，分离文件路径和行范围 */
export function parseMentionPath(mention: string): {
  filePath: string;
  lineStart?: number;
  lineEnd?: number;
} {
  const hashIdx = mention.indexOf('#L');
  if (hashIdx < 0) {
    return { filePath: mention };
  }
  const filePath = mention.slice(0, hashIdx);
  const rangeStr = mention.slice(hashIdx + 2); // after #L
  const dashIdx = rangeStr.indexOf('-');
  if (dashIdx >= 0) {
    return {
      filePath,
      lineStart: parseInt(rangeStr.slice(0, dashIdx), 10),
      lineEnd: parseInt(rangeStr.slice(dashIdx + 1), 10),
    };
  }
  return {
    filePath,
    lineStart: parseInt(rangeStr, 10),
  };
}

/** 格式化文件附件为 XML 风格标签 */
export function formatAttachment(filePath: string, content: string): string {
  return `<file path="${filePath}">\n${content}\n</file>`;
}

/** 展开所有 @mentions，读取文件内容，返回展开后的提示词 */
export function expandMentions(
  input: string,
  cwd: string,
): { expandedPrompt: string; attachedFiles: string[] } {
  const mentions = extractMentions(input);
  if (mentions.length === 0) {
    return { expandedPrompt: input, attachedFiles: [] };
  }

  const attachments: string[] = [];
  const attachedFiles: string[] = [];

  for (const mention of mentions) {
    const parsed = parseMentionPath(mention);
    const resolved = path.isAbsolute(parsed.filePath)
      ? parsed.filePath
      : path.join(cwd, parsed.filePath);

    try {
      const stat = fs.statSync(resolved);
      if (stat.isDirectory()) {
        // Directory: list files
        const entries = fs.readdirSync(resolved);
        const listing = entries.join('\n');
        attachments.push(formatAttachment(parsed.filePath, listing));
        attachedFiles.push(resolved);
      } else {
        // File: read content, optionally slice lines
        let content = fs.readFileSync(resolved, 'utf-8');
        if (parsed.lineStart !== undefined) {
          const lines = content.split('\n');
          const start = parsed.lineStart - 1; // 1-based to 0-based
          const end = parsed.lineEnd !== undefined ? parsed.lineEnd : parsed.lineStart;
          content = lines.slice(start, end).join('\n');
        }
        attachments.push(formatAttachment(parsed.filePath, content));
        attachedFiles.push(resolved);
      }
    } catch {
      attachments.push(formatAttachment(mention, `[文件未找到: ${resolved}]`));
    }
  }

  const expandedPrompt = input + '\n\n' + attachments.join('\n\n');
  return { expandedPrompt, attachedFiles };
}
