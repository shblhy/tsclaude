/**
 * 第3层：服务层 - 参数解析器
 *
 * 解析命令行风格的参数字符串：
 * - 长标志：--flag, --key=value
 * - 短标志：-f, -v
 * - 位置参数：file1 file2
 * - 引号字符串："hello world"
 */

export interface ParsedArguments {
  flags: Record<string, string | boolean>;
  positional: string[];
  raw: string;
}

export class ArgumentParser {
  parse(input: string): ParsedArguments {
    const flags: Record<string, string | boolean> = {};
    const positional: string[] = [];
    const tokens = this.tokenize(input);

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      if (token.startsWith('--')) {
        const eqIndex = token.indexOf('=');
        if (eqIndex > 0) {
          const key = token.slice(2, eqIndex);
          const value = token.slice(eqIndex + 1);
          flags[key] = value;
        } else {
          const key = token.slice(2);
          const next = tokens[i + 1];
          if (next && !next.startsWith('-')) {
            flags[key] = next;
            i++;
          } else {
            flags[key] = true;
          }
        }
      } else if (token.startsWith('-') && token.length === 2) {
        const key = token.slice(1);
        flags[key] = true;
      } else {
        positional.push(token);
      }
    }

    return { flags, positional, raw: input };
  }

  private tokenize(input: string): string[] {
    const tokens: string[] = [];
    let current = '';
    let inQuote = false;
    let quoteChar = '';

    for (let i = 0; i < input.length; i++) {
      const char = input[i];

      if ((char === '"' || char === "'") && !inQuote) {
        inQuote = true;
        quoteChar = char;
      } else if (char === quoteChar && inQuote) {
        inQuote = false;
        quoteChar = '';
      } else if (char === ' ' && !inQuote) {
        if (current) {
          tokens.push(current);
          current = '';
        }
      } else {
        current += char;
      }
    }

    if (current) {
      tokens.push(current);
    }

    return tokens;
  }
}
