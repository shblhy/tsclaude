/**
 * 第3层：服务层 - 参数替换器
 *
 * 对应 Claude Code 的 src/utils/argumentSubstitution.ts
 *
 * 核心职责：
 * - 在 skill/command 模板中替换占位符
 * - 支持 $ARGUMENTS（全量替换）
 * - 支持 $ARGUMENTS[0], $ARGUMENTS[1]（索引替换）
 * - 支持 $0, $1（简写索引）
 * - 支持命名参数 $foo, $bar（通过 frontmatter 定义）
 */

/**
 * 解析参数字符串为数组
 * 支持引号（双引号和单引号）包裹含空格的参数
 *
 * "foo bar baz"           => ["foo", "bar", "baz"]
 * 'foo "hello world" baz' => ["foo", "hello world", "baz"]
 */
export function parseArguments(args: string | undefined): string[] {
  if (!args || !args.trim()) return [];

  const result: string[] = [];
  let current = '';
  let inQuote: '"' | "'" | null = null;

  for (let i = 0; i < args.length; i++) {
    const ch = args[i]!;

    if (inQuote) {
      if (ch === inQuote) {
        inQuote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === ' ' || ch === '\t') {
      if (current) {
        result.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }

  if (current) result.push(current);
  return result;
}

/**
 * 解析参数名列表
 * 接受空格分隔的字符串或字符串数组
 * 过滤掉空字符串和纯数字名（与 $0, $1 冲突）
 */
export function parseArgumentNames(
  argumentNames: string | string[] | undefined,
): string[] {
  if (!argumentNames) return [];

  const isValidName = (name: string): boolean =>
    typeof name === 'string' && name.trim() !== '' && !/^\d+$/.test(name);

  if (Array.isArray(argumentNames)) {
    return argumentNames.filter(isValidName);
  }
  if (typeof argumentNames === 'string') {
    return argumentNames.split(/\s+/).filter(isValidName);
  }
  return [];
}

/**
 * 生成渐进式参数提示
 * 显示尚未填写的参数名
 *
 * @param argNames - frontmatter 定义的参数名列表
 * @param typedArgs - 用户已输入的参数
 * @returns 提示字符串如 "[arg2] [arg3]"，或 undefined 如果全部已填
 */
export function generateProgressiveArgumentHint(
  argNames: string[],
  typedArgs: string[],
): string | undefined {
  const remaining = argNames.slice(typedArgs.length);
  if (remaining.length === 0) return undefined;
  return remaining.map(name => `[${name}]`).join(' ');
}

/**
 * 在模板内容中替换参数占位符
 *
 * @param content - 包含占位符的模板内容
 * @param args - 原始参数字符串
 * @param appendIfNoPlaceholder - 无占位符时是否追加 "ARGUMENTS: {args}"
 * @param argumentNames - 命名参数列表（映射到索引位置）
 */
export function substituteArguments(
  content: string,
  args: string | undefined,
  appendIfNoPlaceholder = true,
  argumentNames: string[] = [],
): string {
  // undefined/null 表示未提供参数，原样返回
  if (args === undefined || args === null) return content;

  const parsedArgs = parseArguments(args);
  const originalContent = content;

  // 替换命名参数（$foo, $bar）
  for (let i = 0; i < argumentNames.length; i++) {
    const name = argumentNames[i];
    if (!name) continue;
    // 匹配 $name，但不匹配 $name[...] 或 $nameXxx（单词字符边界）
    content = content.replace(
      new RegExp(`\\$${name}(?![\\[\\w])`, 'g'),
      parsedArgs[i] ?? '',
    );
  }

  // 替换索引参数 $ARGUMENTS[0], $ARGUMENTS[1] 等
  content = content.replace(/\$ARGUMENTS\[(\d+)\]/g, (_, indexStr: string) => {
    const index = parseInt(indexStr, 10);
    return parsedArgs[index] ?? '';
  });

  // 替换简写索引 $0, $1 等
  content = content.replace(/\$(\d+)(?!\w)/g, (_, indexStr: string) => {
    const index = parseInt(indexStr, 10);
    return parsedArgs[index] ?? '';
  });

  // 替换 $ARGUMENTS 为完整参数字符串
  content = content.replaceAll('$ARGUMENTS', args);

  // 无占位符时追加参数
  if (content === originalContent && appendIfNoPlaceholder && args) {
    content = content + `\n\nARGUMENTS: ${args}`;
  }

  return content;
}
