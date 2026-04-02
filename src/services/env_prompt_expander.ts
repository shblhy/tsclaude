/**
 * 系统提示词环境变量展开器
 *
 * 支持在提示词模板中使用 {{env:VAR_NAME}} 语法引用环境变量，
 * 并可提供默认值 {{env:VAR_NAME|default_value}}。
 *
 * 用途：
 * - CLAUDE.md 中引用当前项目配置
 * - 系统提示词中动态注入运行环境信息
 *
 * 与 prompt_template.ts 的区别：
 * - prompt_template.ts 处理 {{var}} → 用户传入变量
 * - 本模块处理 {{env:VAR}} → 自动从 process.env 读取
 * - 两者语法不冲突，可叠加使用
 */

/** 展开结果 */
export interface EnvExpansionResult {
  /** 展开后的文本 */
  text: string;
  /** 成功展开的变量名列表（去重） */
  expanded: string[];
  /** 未找到且无默认值的变量名列表 */
  missing: string[];
}

/** 验证结果 */
export interface EnvValidationResult {
  /** 在 process.env 中不存在（且无默认值）的变量名 */
  missingVars: string[];
  /** 文本中所有引用的 env 变量名 */
  allVars: string[];
}

/** 匹配 {{env:VAR_NAME}} 和 {{env:VAR_NAME|default}} 的正则 */
const ENV_VAR_PATTERN = /\{\{env:([A-Z_][A-Z0-9_]*)(?:\|([^}]*))?\}\}/g;

/**
 * 展开文本中所有 {{env:VAR}} 语法
 *
 * @param template 可能包含 {{env:VAR}} 的模板文本
 * @returns 展开结果（含展开后文本、成功列表、缺失列表）
 */
export function expandEnvVars(template: string): EnvExpansionResult {
  const expandedSet = new Set<string>();
  const missingSet = new Set<string>();

  const text = template.replace(
    ENV_VAR_PATTERN,
    (_match, varName: string, defaultValue?: string) => {
      const envValue = process.env[varName];

      if (envValue !== undefined && envValue !== '') {
        expandedSet.add(varName);
        return envValue;
      }

      if (defaultValue !== undefined) {
        // 有默认值：使用默认值（即使环境变量为空字符串也用默认值）
        expandedSet.add(varName);
        return defaultValue;
      }

      // 无值无默认值：保留原始占位符并标记为缺失
      missingSet.add(varName);
      return _match; // 保留 {{env:VAR}} 原样
    },
  );

  return {
    text,
    expanded: Array.from(expandedSet),
    missing: Array.from(missingSet),
  };
}

/**
 * 验证模板中引用的所有 env 变量是否都存在
 *
 * @param template 模板文本
 * @returns 验证结果（缺失变量列表、所有变量列表）
 */
export function validateEnvExpansion(template: string): EnvValidationResult {
  const allVars: string[] = [];
  const missingVars: string[] = [];

  for (const match of template.matchAll(ENV_VAR_PATTERN)) {
    const varName = match[1]!;
    const hasDefault = match[2] !== undefined;
    allVars.push(varName);

    const envValue = process.env[varName];
    if ((envValue === undefined || envValue === '') && !hasDefault) {
      missingVars.push(varName);
    }
  }

  return {
    allVars: Array.from(new Set(allVars)),
    missingVars: Array.from(new Set(missingVars)),
  };
}
