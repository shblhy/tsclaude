/**
 * GrammarParser - 简单语法解析器
 *
 * 基于规则的语法解析，支持：
 * - 变量赋值：name = value
 * - 函数调用：name(arg1, arg2)
 * - 标识符：myVar
 * - 数字字面量：123
 */

export interface ParseResult {
  type: "assignment" | "call" | "identifier" | "number" | "error";
  name?: string;
  value?: string;
  args?: string[];
  raw: string;
}

export class GrammarParser {
  private static readonly ASSIGNMENT = /^([a-zA-Z_]\w*)\s*=\s*(.+)$/;
  private static readonly CALL = /^([a-zA-Z_]\w*)\s*\(([^)]*)\)$/;
  private static readonly IDENTIFIER = /^[a-zA-Z_]\w*$/;
  private static readonly NUMBER = /^\d+(\.\d+)?$/;

  parse(input: string): ParseResult {
    const trimmed = input.trim();

    const assignment = trimmed.match(GrammarParser.ASSIGNMENT);
    if (assignment) {
      return { type: "assignment", name: assignment[1], value: assignment[2].trim(), raw: trimmed };
    }

    const call = trimmed.match(GrammarParser.CALL);
    if (call) {
      const args = call[2].trim() === "" ? [] : call[2].split(",").map(a => a.trim());
      return { type: "call", name: call[1], args, raw: trimmed };
    }

    if (GrammarParser.IDENTIFIER.test(trimmed)) {
      return { type: "identifier", name: trimmed, raw: trimmed };
    }

    if (GrammarParser.NUMBER.test(trimmed)) {
      return { type: "number", value: trimmed, raw: trimmed };
    }

    return { type: "error", raw: trimmed };
  }
}
