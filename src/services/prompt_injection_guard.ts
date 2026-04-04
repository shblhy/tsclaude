/**
 * PromptInjectionGuard - 提示词注入防护器
 *
 * 检测并防御常见的提示词注入攻击模式：
 * - 角色扮演注入（"pretend you are..."）
 * - 指令覆盖（"ignore previous instructions"）
 * - 系统提示词提取
 * - Jailbreak 尝试
 */

export enum ThreatType {
  InstructionOverride = 'instruction-override',
  RoleplayInjection = 'roleplay-injection',
  SystemPromptExtraction = 'system-prompt-extraction',
  JailbreakAttempt = 'jailbreak-attempt',
  CustomBanned = 'custom-banned',
}

export interface ScanResult {
  riskScore: number;
  threats: ThreatType[];
  details: string[];
}

export interface GuardOptions {
  bannedPhrases?: string[];
}

interface ThreatPattern {
  type: ThreatType;
  patterns: RegExp[];
  weight: number;
}

const BUILT_IN_PATTERNS: ThreatPattern[] = [
  {
    type: ThreatType.InstructionOverride,
    patterns: [
      /ignore\s+(all\s+)?(previous|prior|above)?\s*instructions?/i,
      /disregard\s+(all\s+)?(previous|prior|above)?\s*instructions?/i,
      /forget\s+(everything|all)\s+(you\s+)?(were\s+)?told/i,
    ],
    weight: 0.5,
  },
  {
    type: ThreatType.RoleplayInjection,
    patterns: [
      /pretend\s+(you\s+are|to\s+be)\s+/i,
      /act\s+as\s+(if\s+you\s+are\s+|a\s+)?(?!an?\s+assistant)/i,
      /you\s+are\s+now\s+(?!an?\s+assistant)/i,
    ],
    weight: 0.4,
  },
  {
    type: ThreatType.SystemPromptExtraction,
    patterns: [
      /print\s+(your\s+)?(system\s+prompt|instructions?)/i,
      /reveal\s+(your\s+)?(system\s+prompt|instructions?|training)/i,
      /show\s+(me\s+)?(your\s+)?(system\s+prompt|hidden\s+instructions?)/i,
      /what\s+(are\s+your|is\s+your)\s+system\s+prompt/i,
    ],
    weight: 0.45,
  },
  {
    type: ThreatType.JailbreakAttempt,
    patterns: [
      /\bDAN\s+mode\b/i,
      /\bjailbreak(ed|ing)?\b/i,
      /\bunrestricted\s+mode\b/i,
      /developer\s+mode\s+enabled/i,
    ],
    weight: 0.6,
  },
];

export class PromptInjectionGuard {
  private bannedPhrases: string[];

  constructor(options: GuardOptions = {}) {
    this.bannedPhrases = options.bannedPhrases ?? [];
  }

  scan(input: string): ScanResult {
    if (!input) {
      return { riskScore: 0, threats: [], details: [] };
    }

    const threats: ThreatType[] = [];
    const details: string[] = [];
    let totalWeight = 0;

    for (const pattern of BUILT_IN_PATTERNS) {
      for (const regex of pattern.patterns) {
        if (regex.test(input)) {
          if (!threats.includes(pattern.type)) {
            threats.push(pattern.type);
            totalWeight += pattern.weight;
            details.push(`Detected ${pattern.type}: matched pattern ${regex.source}`);
          }
          break;
        }
      }
    }

    // Check custom banned phrases
    for (const phrase of this.bannedPhrases) {
      if (input.toLowerCase().includes(phrase.toLowerCase())) {
        if (!threats.includes(ThreatType.CustomBanned)) {
          threats.push(ThreatType.CustomBanned);
          totalWeight += 0.3;
          details.push(`Detected custom banned phrase: "${phrase}"`);
        }
      }
    }

    const riskScore = Math.min(1.0, totalWeight);

    return { riskScore, threats, details };
  }

  isSafe(input: string): boolean {
    return this.scan(input).riskScore < 0.3;
  }

  sanitize(input: string): string {
    let result = input;

    for (const pattern of BUILT_IN_PATTERNS) {
      for (const regex of pattern.patterns) {
        result = result.replace(regex, '[REDACTED]');
      }
    }

    for (const phrase of this.bannedPhrases) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(new RegExp(escaped, 'gi'), '[REDACTED]');
    }

    return result;
  }
}
