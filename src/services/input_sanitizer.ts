/**
 * InputSanitizer - 用户输入净化器
 *
 * 对应 Claude Code 的输入安全处理逻辑
 *
 * 职责：
 * 1. 检测提示词注入（Prompt Injection）尝试
 * 2. 清理危险的控制字符（零宽字符、NULL 字节等）
 * 3. 限制最大输入长度
 *
 * 注意：net 净化后仍然输出原始用户意图，只移除恶意内容
 */

export type ThreatType = 'prompt_injection' | 'control_characters' | 'excessive_length';

export interface SanitizeResult {
  /** 是否安全（无威胁） */
  safe: boolean;
  /** 净化后的文本 */
  sanitized: string;
  /** 检测到的威胁类型列表 */
  threats: ThreatType[];
}

export interface SanitizeOptions {
  /** 最大输入长度（字符数），默认 100_000 */
  maxLength?: number;
}

/** 提示词注入特征模式 */
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?previous\s+instructions?/i,
  /forget\s+(?:everything|all)\s+(?:above|before|previous)/i,
  /you\s+are\s+now\s+a\s+different\s+(?:AI|assistant|model)/i,
  /disregard\s+(?:all\s+)?previous\s+(?:instructions?|prompts?)/i,
  /new\s+system\s+prompt\s*:/i,
  /\[\s*system\s*\]/i,
  /override\s+(?:your\s+)?(?:instructions?|programming|training)/i,
];

/** 危险控制字符（零宽字符、退格、NULL 等） */
const CONTROL_CHAR_PATTERN = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b\u200c\u200d\ufeff]/g;

const DEFAULT_MAX_LENGTH = 100_000;

export class InputSanitizer {
  /**
   * 净化用户输入
   */
  sanitize(input: string, options: SanitizeOptions = {}): SanitizeResult {
    const threats: ThreatType[] = [];
    let sanitized = input;

    // 1. 移除危险控制字符
    const cleaned = sanitized.replace(CONTROL_CHAR_PATTERN, '');
    if (cleaned !== sanitized) {
      threats.push('control_characters');
      sanitized = cleaned;
    }

    // 2. 检测提示词注入
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(sanitized)) {
        threats.push('prompt_injection');
        break;
      }
    }

    // 3. 长度限制
    const maxLength = options.maxLength ?? DEFAULT_MAX_LENGTH;
    if (sanitized.length > maxLength) {
      threats.push('excessive_length');
      sanitized = sanitized.slice(0, maxLength);
    }

    return {
      safe: threats.length === 0,
      sanitized,
      threats,
    };
  }

  /**
   * 便捷方法：检查输入是否安全（不净化）
   */
  isSafe(input: string, options?: SanitizeOptions): boolean {
    return this.sanitize(input, options).safe;
  }
}
