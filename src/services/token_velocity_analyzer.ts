/**
 * 第3层：业务逻辑层 - Token 消耗速率分析器
 *
 * 对应 Claude Code 的 token_velocity.ts（services 层）。
 * 功能：
 * 1. 记录每轮 API 调用消耗的 token 数量与时间戳
 * 2. 计算整体消耗速率（tokens/s）
 * 3. 检测异常 token 消耗（单轮超过历史均值 5 倍）
 * 4. 提供滑动窗口速率计算
 */

/** 单条 token 采样记录 */
export interface TokenSample {
  /** 本轮消耗的 token 数 */
  tokens: number;
  /** 采样时间戳（毫秒） */
  timestampMs: number;
}

/** 速率分析报告 */
export interface VelocityReport {
  sampleCount: number;
  totalTokens: number;
  /** 整体速率：totalTokens / 总时长（tokens/s），单个采样时为 0 */
  tokensPerSecond: number;
  /** 单轮最高消耗 */
  peakTokensPerTurn: number;
  /** 平均每轮消耗 */
  avgTokensPerTurn: number;
}

/** 异常检测：最后一个采样超过历史均值的倍数阈值 */
const ANOMALY_MULTIPLIER = 5;
/** 至少需要多少个采样才进行异常检测 */
const MIN_SAMPLES_FOR_ANOMALY = 3;

export class TokenVelocityAnalyzer {
  private samples: TokenSample[] = [];

  /** 记录一条 token 采样 */
  record(sample: TokenSample): void {
    this.samples.push(sample);
  }

  /** 重置所有采样数据 */
  reset(): void {
    this.samples = [];
  }

  /** 生成完整速率报告 */
  report(): VelocityReport {
    const count = this.samples.length;
    if (count === 0) {
      return { sampleCount: 0, totalTokens: 0, tokensPerSecond: 0, peakTokensPerTurn: 0, avgTokensPerTurn: 0 };
    }

    const totalTokens = this.samples.reduce((sum, s) => sum + s.tokens, 0);
    const peakTokensPerTurn = Math.max(...this.samples.map(s => s.tokens));
    const avgTokensPerTurn = totalTokens / count;

    let tokensPerSecond = 0;
    if (count > 1) {
      const first = this.samples[0].timestampMs;
      const last = this.samples[count - 1].timestampMs;
      const durationSec = (last - first) / 1000;
      tokensPerSecond = durationSec > 0 ? totalTokens / durationSec : 0;
    }

    return { sampleCount: count, totalTokens, tokensPerSecond, peakTokensPerTurn, avgTokensPerTurn };
  }

  /**
   * 检测最后一个采样是否为异常消耗。
   * 需要至少 MIN_SAMPLES_FOR_ANOMALY 个采样才执行检测。
   * 当最后一个采样超过历史均值 ANOMALY_MULTIPLIER 倍时返回 true。
   */
  isAnomalous(): boolean {
    if (this.samples.length < MIN_SAMPLES_FOR_ANOMALY) return false;
    const last = this.samples[this.samples.length - 1];
    const preceding = this.samples.slice(0, -1);
    const avg = preceding.reduce((sum, s) => sum + s.tokens, 0) / preceding.length;
    return avg > 0 && last.tokens >= avg * ANOMALY_MULTIPLIER;
  }

  /**
   * 计算最近 n 个采样的滑动窗口速率（tokens/s）。
   * 若窗口内少于 2 个采样，返回 0。
   */
  windowedRate(n: number): number {
    const window = this.samples.slice(-n);
    if (window.length < 2) return 0;
    const totalTokens = window.reduce((sum, s) => sum + s.tokens, 0);
    const durationSec = (window[window.length - 1].timestampMs - window[0].timestampMs) / 1000;
    return durationSec > 0 ? totalTokens / durationSec : 0;
  }
}
