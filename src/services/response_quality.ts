/**
 * 响应质量检测器
 *
 * 检测 API 响应中可能存在的质量问题：
 * 1. 截断检测：未闭合的代码块、句子中断等
 * 2. 重复检测：段落级或行级内容重复
 * 3. 空/极短响应检测
 */

/** 质量问题类型 */
export type QualityIssueType = 'truncated' | 'repetition' | 'empty' | 'suspicious';

/** 单个质量问题 */
export interface QualityIssue {
  /** 问题类型 */
  type: QualityIssueType;
  /** 问题描述 */
  description: string;
  /** 问题严重程度 */
  severity: 'low' | 'medium' | 'high';
}

/** 质量等级 */
export type QualityLevel = 'good' | 'warning' | 'poor';

/** 质量检测结果 */
export interface QualityCheckResult {
  /** 质量等级 */
  quality: QualityLevel;
  /** 发现的问题列表 */
  issues: QualityIssue[];
  /** 响应文本长度 */
  textLength: number;
}

/** 最小正常响应长度（字符） */
const MIN_NORMAL_LENGTH = 3;

/**
 * 检测未闭合的代码块
 */
function detectUnclosedCodeBlocks(text: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const codeBlockPattern = /```/g;
  let count = 0;
  let match;

  while ((match = codeBlockPattern.exec(text)) !== null) {
    count++;
  }

  // 奇数个 ``` 说明有未闭合的代码块
  if (count % 2 !== 0) {
    issues.push({
      type: 'truncated',
      description: `检测到未闭合的代码块（${count} 个反引号序列，应为偶数）`,
      severity: 'high',
    });
  }

  return issues;
}

/**
 * 检测重复内容（段落级）
 */
function detectRepetition(text: string): QualityIssue[] {
  const issues: QualityIssue[] = [];

  // 段落级重复检测
  const paragraphs = text.split(/\n\s*\n/).map(p => p.trim()).filter(p => p.length > 20);
  const seen = new Set<string>();
  let repeatCount = 0;

  for (const para of paragraphs) {
    // 归一化（去除尾随空白，忽略大小写）
    const normalized = para.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(normalized)) {
      repeatCount++;
    } else {
      seen.add(normalized);
    }
  }

  if (repeatCount > 0) {
    issues.push({
      type: 'repetition',
      description: `检测到 ${repeatCount} 个重复段落`,
      severity: repeatCount > 2 ? 'high' : 'medium',
    });
  }

  // 行级重复检测（连续重复行）
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 5);
  const lineSeen = new Map<string, number>();

  for (const line of lines) {
    lineSeen.set(line, (lineSeen.get(line) ?? 0) + 1);
  }

  const maxRepeat = Math.max(...lineSeen.values(), 0);
  if (maxRepeat >= 2) {
    issues.push({
      type: 'repetition',
      description: `检测到同一行重复 ${maxRepeat} 次`,
      severity: 'high',
    });
  }

  return issues;
}

/**
 * 检测空或极短响应
 */
function detectEmptyOrShort(text: string): QualityIssue[] {
  const issues: QualityIssue[] = [];

  if (!text || text.trim().length === 0) {
    issues.push({
      type: 'empty',
      description: '响应内容为空',
      severity: 'high',
    });
  } else if (text.trim().length < MIN_NORMAL_LENGTH) {
    issues.push({
      type: 'truncated',
      description: `响应极短（${text.trim().length} 字符），可能被截断`,
      severity: 'medium',
    });
  }

  return issues;
}

/**
 * 将问题列表转换为质量等级
 */
function computeQualityLevel(issues: QualityIssue[]): QualityLevel {
  if (issues.length === 0) return 'good';

  const hasHigh = issues.some(i => i.severity === 'high');
  if (hasHigh) return 'poor';

  return 'warning';
}

/**
 * 响应质量检测器
 */
export class ResponseQualityChecker {
  /**
   * 检测响应文本的质量问题
   */
  check(text: string): QualityCheckResult {
    const issues: QualityIssue[] = [];

    // 1. 空/极短检测
    issues.push(...detectEmptyOrShort(text));

    // 2. 截断检测（仅当非空时）
    if (text.trim().length > 0) {
      issues.push(...detectUnclosedCodeBlocks(text));
    }

    // 3. 重复检测
    if (text.trim().length > 0) {
      issues.push(...detectRepetition(text));
    }

    const quality = computeQualityLevel(issues);

    return {
      quality,
      issues,
      textLength: text.length,
    };
  }

  /**
   * 格式化质量报告
   */
  formatReport(result: QualityCheckResult): string {
    const qualityLabels: Record<QualityLevel, string> = {
      good: '良好',
      warning: '警告',
      poor: '差',
    };

    if (result.issues.length === 0) {
      return `响应质量：${qualityLabels[result.quality]}（${result.textLength} 字符，无问题）`;
    }

    const lines = [`响应质量：${qualityLabels[result.quality]}（${result.textLength} 字符）`];
    for (const issue of result.issues) {
      lines.push(`  [${issue.severity}] ${issue.description}`);
    }
    return lines.join('\n');
  }
}
