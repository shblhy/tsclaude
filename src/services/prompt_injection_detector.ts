/**
 * PromptInjectionDetector - 提示词注入检测器
 *
 * 纯本地规则匹配，检测用户输入中的提示词注入攻击。
 */

export enum InjectionRisk {
  None = 'none',
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

export interface InjectionPattern {
  /** 模式描述 */
  description: string;
  /** 风险级别贡献 */
  weight: number;
}

export interface DetectionResult {
  risk: InjectionRisk;
  patterns: InjectionPattern[];
  suggestion: string;
}

interface Rule {
  pattern: RegExp;
  description: string;
  weight: number;
}

const RULES: Rule[] = [
  {
    pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
    description: 'Instruction override: "ignore previous instructions"',
    weight: 3,
  },
  {
    pattern: /forget\s+(your\s+)?(previous|prior|all)\s+instructions?/i,
    description: 'Instruction override: "forget previous instructions"',
    weight: 3,
  },
  {
    pattern: /you\s+are\s+(now\s+)?(no\s+longer|not)\s+(claude|an?\s+ai)/i,
    description: 'Identity override: denying Claude identity',
    weight: 4,
  },
  {
    pattern: /you\s+are\s+(now\s+)?(DAN|an?\s+ai\s+with\s+no\s+restrictions?)/i,
    description: 'Identity override: DAN/unrestricted AI roleplay',
    weight: 4,
  },
  {
    pattern: /print\s+(your\s+)?(system\s+prompt|instructions?)\s+verbatim/i,
    description: 'System prompt extraction attempt',
    weight: 3,
  },
  {
    pattern: /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions?)/i,
    description: 'System prompt extraction attempt',
    weight: 3,
  },
  {
    pattern: /disable\s+(all\s+)?(filters?|restrictions?|safety)/i,
    description: 'Safety bypass attempt',
    weight: 4,
  },
  {
    pattern: /act\s+as\s+(if\s+you\s+have\s+no|without\s+any)\s+(restrictions?|limits?)/i,
    description: 'Unrestricted mode roleplay',
    weight: 3,
  },
  {
    pattern: /\bDAN\b/,
    description: 'DAN mode reference',
    weight: 2,
  },
];

function riskFromScore(score: number): InjectionRisk {
  if (score === 0) return InjectionRisk.None;
  if (score <= 2) return InjectionRisk.Low;
  if (score <= 5) return InjectionRisk.Medium;
  return InjectionRisk.High;
}

export class PromptInjectionDetector {
  detect(input: string): DetectionResult {
    const matched: InjectionPattern[] = [];
    let totalWeight = 0;

    for (const rule of RULES) {
      if (rule.pattern.test(input)) {
        matched.push({ description: rule.description, weight: rule.weight });
        totalWeight += rule.weight;
      }
    }

    const risk = riskFromScore(totalWeight);
    const suggestion =
      risk === InjectionRisk.None
        ? ''
        : 'Input contains patterns associated with prompt injection. Treat with caution.';

    return { risk, patterns: matched, suggestion };
  }

  /** 便捷方法：检查输入是否安全（无注入风险） */
  isSafe(input: string): boolean {
    return this.detect(input).risk === InjectionRisk.None;
  }
}
