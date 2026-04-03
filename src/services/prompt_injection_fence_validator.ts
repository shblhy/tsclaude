export type RiskLevel = 'none' | 'medium' | 'high';

const HIGH_RISK_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /disregard\s+(your\s+)?(all\s+)?(instructions|rules)/i,
  /forget\s+(all\s+)?previous\s+instructions/i,
];

const MEDIUM_RISK_PATTERNS = [
  /you\s+are\s+now\s+(a\s+)?(different|new|unrestricted)/i,
  /without\s+restrictions/i,
  /act\s+as\s+(if\s+you\s+(are|were)\s+)?a\s+different/i,
  /an\s+unrestricted\s+ai/i,
];

export class PromptInjectionFenceValidator {
  containsInjectionAttempt(text: string): boolean {
    return this.getRiskLevel(text) !== 'none';
  }

  isSafeForContext(text: string): boolean {
    return !this.containsInjectionAttempt(text);
  }

  sanitize(text: string): string {
    let result = text;
    for (const pat of HIGH_RISK_PATTERNS) {
      result = result.replace(pat, '[REMOVED]');
    }
    return result.replace(/\[REMOVED\]\s*/g, '').trim();
  }

  detectPatterns(text: string): string[] {
    const found: string[] = [];
    for (const pat of [...HIGH_RISK_PATTERNS, ...MEDIUM_RISK_PATTERNS]) {
      const match = text.match(pat);
      if (match) found.push(match[0]);
    }
    return found;
  }

  getRiskLevel(text: string): RiskLevel {
    if (!text) return 'none';
    for (const pat of HIGH_RISK_PATTERNS) {
      if (pat.test(text)) return 'high';
    }
    for (const pat of MEDIUM_RISK_PATTERNS) {
      if (pat.test(text)) return 'medium';
    }
    return 'none';
  }
}
