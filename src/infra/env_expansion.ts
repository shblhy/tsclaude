/**
 * 第1层：基础设施层 - 环境变量展开
 *
 * 对应 Claude Code 的 envExpansion.ts
 *
 * 核心职责：
 * - 展开字符串中的 ${VAR} 环境变量引用
 * - 支持 ${VAR:-default} 默认值语法
 * - 报告缺失的变量
 */

/**
 * 展开字符串中的环境变量
 * 支持 ${VAR} 和 ${VAR:-default} 语法
 * @returns 展开结果和缺失变量列表
 */
export function expandEnvVarsInString(value: string): {
  expanded: string;
  missingVars: string[];
} {
  const missingVars: string[] = [];

  const expanded = value.replace(/\$\{([^}]+)\}/g, (match, varContent) => {
    // 用 :- 分割，支持默认值（limit 2 保留默认值中的 :-）
    const [varName, defaultValue] = varContent.split(':-', 2);
    const envValue = process.env[varName];

    if (envValue !== undefined) {
      return envValue;
    }
    if (defaultValue !== undefined) {
      return defaultValue;
    }

    // 记录缺失变量
    missingVars.push(varName);
    // 保留原始文本以便调试
    return match;
  });

  return { expanded, missingVars };
}
