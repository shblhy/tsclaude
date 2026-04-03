/**
 * AgentOutputParser - Agent 输出解析器
 *
 * 解析 Claude Code agent 子进程执行完毕后的结构化输出：
 * - 剥离 thinking 块，提取最终答案
 * - 检测执行成功/失败
 * - 提取工具调用记录
 * - 提取修改的文件列表
 */

export interface ToolCallRecord {
  name: string;
  args: string;
}

export interface AgentOutputSummary {
  answer: string;
  success: boolean;
  toolCalls: ToolCallRecord[];
  modifiedFiles: string[];
}

const WRITE_TOOLS = new Set(['Write', 'Edit', 'NotebookEdit']);
const ERROR_PATTERNS = /\b(error|failed|failure|exception|cannot|unable)\b/i;

export class AgentOutputParser {
  /** 提取最终答案文本（去除 thinking 块） */
  extractFinalAnswer(output: string): string {
    return output
      .replace(/<thinking>[\s\S]*?<\/thinking>/g, '')
      .trim();
  }

  /** 判断 agent 是否成功完成任务 */
  isSuccess(output: string): boolean {
    if (!output.trim()) return false;
    return !ERROR_PATTERNS.test(output);
  }

  /** 提取工具调用记录（格式：[TOOL_CALL: ToolName] args） */
  extractToolCalls(output: string): ToolCallRecord[] {
    const records: ToolCallRecord[] = [];
    const regex = /\[TOOL_CALL:\s*(\w+)\]\s*([^\n]*)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(output)) !== null) {
      records.push({ name: match[1], args: match[2].trim() });
    }
    return records;
  }

  /** 提取被写入/修改的文件路径列表 */
  extractModifiedFiles(output: string): string[] {
    const files: string[] = [];
    const regex = /\[TOOL_CALL:\s*(\w+)\]\s*([^\n]*)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(output)) !== null) {
      const toolName = match[1];
      const args = match[2].trim();
      if (WRITE_TOOLS.has(toolName) && args) {
        files.push(args);
      }
    }
    return files;
  }

  /** 生成 agent 输出的结构化摘要 */
  getSummary(output: string): AgentOutputSummary {
    return {
      answer: this.extractFinalAnswer(output),
      success: this.isSuccess(output),
      toolCalls: this.extractToolCalls(output),
      modifiedFiles: this.extractModifiedFiles(output),
    };
  }
}
