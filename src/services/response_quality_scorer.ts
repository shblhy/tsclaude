/**
 * ResponseQualityScorer - 响应质量评分器
 *
 * 对应 Claude Code 的响应质量分析需求
 *
 * 核心职责：
 * - 评估 AI 响应的相关性、详细度、结构化程度
 * - 检测代码块和 Markdown 结构
 * - 统计多轮响应的质量均值
 */

export interface QualityScore {
  /** 综合评分（0-1） */
  overall: number;
  /** 与问题的相关性（0-1，基于关键词重叠） */
  relevance: number;
  /** 长度评分（0-1，适中长度得高分） */
  length: number;
  /** 是否包含代码块 */
  hasCode: boolean;
  /** 是否有结构（列表/标题） */
  hasStructure: boolean;
}

/** 计算两个字符串的词语重叠率 */
function wordOverlap(a: string, b: string): number {
  if (!a || !b) return 0;
  const wordsA = new Set(a.toLowerCase().match(/\w+/g) || []);
  const wordsB = new Set(b.toLowerCase().match(/\w+/g) || []);
  if (wordsA.size === 0 || wordsB.size === 0) return 0;
  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) overlap++;
  }
  return overlap / Math.max(wordsA.size, wordsB.size);
}

/** 基于文本长度计算长度评分（适中为高，过短或极长略降） */
function scoreLengthQuality(text: string): number {
  const len = text.length;
  if (len === 0) return 0;
  if (len < 10) return 0.1;
  if (len < 50) return 0.3;
  if (len < 200) return 0.6;
  if (len < 2000) return 1.0;
  // 超长内容略降分
  return 0.85;
}

/**
 * 对单个响应进行质量评分
 */
export function scoreResponseQuality(response: string, prompt: string): QualityScore {
  const hasCode = /```[\s\S]*?```/.test(response);
  const hasStructure =
    /^#{1,6}\s+.+/m.test(response) ||
    /^\s*[-*+]\s+.+/m.test(response) ||
    /^\s*\d+\.\s+.+/m.test(response);

  const relevance = wordOverlap(response, prompt);
  const length = scoreLengthQuality(response);

  // 综合评分：长度权重最高，相关性其次，结构加分
  let overall = length * 0.6 + relevance * 0.3;
  if (hasCode) overall += 0.05;
  if (hasStructure) overall += 0.05;
  overall = Math.min(1, overall);

  return { overall, relevance, length, hasCode, hasStructure };
}

/**
 * 多轮响应质量统计器
 */
export class ResponseQualityScorer {
  private scores: QualityScore[] = [];

  /** 记录一条响应并评分 */
  record(response: string, prompt: string): QualityScore {
    const score = scoreResponseQuality(response, prompt);
    this.scores.push(score);
    return score;
  }

  /** 已记录的响应数量 */
  count(): number {
    return this.scores.length;
  }

  /** 平均综合评分 */
  averageScore(): number {
    if (this.scores.length === 0) return 0;
    const sum = this.scores.reduce((acc, s) => acc + s.overall, 0);
    return sum / this.scores.length;
  }

  /** 返回最低质量的评分，若无记录则返回 null */
  lowestScore(): QualityScore | null {
    if (this.scores.length === 0) return null;
    return this.scores.reduce((min, s) => s.overall < min.overall ? s : min, this.scores[0]);
  }

  /** 重置所有记录 */
  reset(): void {
    this.scores = [];
  }
}
