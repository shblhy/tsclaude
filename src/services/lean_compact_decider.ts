export interface LeanCompactConfig {
  thresholdRatio: number;
  maxTokens: number;
  maxMessages?: number;
}

export type CompactReason = "token_threshold" | "message_limit" | "none";
export type UrgencyLevel = "low" | "medium" | "high";

export interface CompactDecision {
  shouldCompact: boolean;
  reason: CompactReason;
  usageRatio: number;
  urgencyLevel: UrgencyLevel;
  remainingTokens: number;
}

export interface UsageSnapshot {
  usedTokens: number;
  messageCount: number;
}

export class LeanCompactDecider {
  constructor(private cfg: LeanCompactConfig) {}

  evaluate(snapshot: UsageSnapshot): CompactDecision {
    const { usedTokens, messageCount } = snapshot;
    const { thresholdRatio, maxTokens, maxMessages } = this.cfg;

    const usageRatio = usedTokens / maxTokens;
    const remainingTokens = maxTokens - usedTokens;

    let urgencyLevel: UrgencyLevel;
    if (usageRatio >= 0.95) {
      urgencyLevel = "high";
    } else if (usageRatio >= thresholdRatio) {
      urgencyLevel = "medium";
    } else {
      urgencyLevel = "low";
    }

    if (usageRatio >= thresholdRatio) {
      return { shouldCompact: true, reason: "token_threshold", usageRatio, urgencyLevel, remainingTokens };
    }

    if (maxMessages !== undefined && messageCount > maxMessages) {
      return { shouldCompact: true, reason: "message_limit", usageRatio, urgencyLevel, remainingTokens };
    }

    return { shouldCompact: false, reason: "none", usageRatio, urgencyLevel, remainingTokens };
  }
}
