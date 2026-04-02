/**
 * 正则表达式测试器
 *
 * 测试正则表达式匹配、提取、替换。
 * 功能：
 * - test(text) 测试匹配并返回详细结果
 * - replace(text, replacement) 替换匹配项
 * - split(text) 按正则分割字符串
 * - 提取所有匹配项
 * - 提取捕获组（包括命名捕获组）
 */

/** 匹配结果 */
export interface MatchResult {
  /** 是否匹配 */
  matches: boolean;
  /** 第一个匹配项 */
  firstMatch?: string;
  /** 所有匹配项（全局模式） */
  allMatches: string[];
  /** 捕获组（第一个匹配的捕获组） */
  groups?: string[];
  /** 命名捕获组 */
  namedGroups?: Record<string, string>;
}

/**
 * 正则表达式测试器
 */
export class RegexTester {
  private regex: RegExp;

  constructor(pattern: RegExp | string, flags?: string) {
    if (typeof pattern === 'string') {
      this.regex = new RegExp(pattern, flags);
    } else {
      this.regex = pattern;
    }
  }

  /**
   * 测试匹配
   */
  test(text: string): MatchResult {
    const result: MatchResult = {
      matches: false,
      allMatches: [],
    };

    // 全局模式：提取所有匹配
    if (this.regex.global) {
      const matches = text.matchAll(this.regex);
      for (const match of matches) {
        result.allMatches.push(match[0]);
        if (!result.matches) {
          result.matches = true;
          result.firstMatch = match[0];
          result.groups = Array.from(match);
          result.namedGroups = match.groups;
        }
      }
    } else {
      // 非全局模式：单次匹配
      const match = this.regex.exec(text);
      if (match) {
        result.matches = true;
        result.firstMatch = match[0];
        result.allMatches = [match[0]];
        result.groups = Array.from(match);
        result.namedGroups = match.groups;
      }
    }

    return result;
  }

  /**
   * 替换匹配项
   */
  replace(text: string, replacement: string | ((match: string) => string)): string {
    if (typeof replacement === 'string') {
      return text.replace(this.regex, replacement);
    } else {
      return text.replace(this.regex, replacement);
    }
  }

  /**
   * 按正则分割字符串
   */
  split(text: string): string[] {
    return text.split(this.regex);
  }

  /**
   * 获取正则表达式
   */
  getRegex(): RegExp {
    return this.regex;
  }
}
