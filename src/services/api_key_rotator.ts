/**
 * ApiKeyRotator - API 密钥轮换管理器
 *
 * 管理多个 API Key，支持 Round-Robin / Random 策略轮换，
 * 自动跳过已耗尽（rate-limited/invalid）的密钥。
 */

/** 轮换策略 */
export enum RotationStrategy {
  RoundRobin = 'round-robin',
  Random = 'random',
}

/**
 * ApiKeyRotator
 *
 * - addKey / removeKey：维护密钥池
 * - getNext：按策略取下一个可用密钥
 * - markExhausted / resetExhausted：标记/恢复密钥可用状态
 * - getActiveCount / getTotalCount：查询池状态
 */
export class ApiKeyRotator {
  private keys: string[] = [];
  private exhausted: Set<string> = new Set();
  private index: number = 0;
  private strategy: RotationStrategy;

  constructor(strategy: RotationStrategy = RotationStrategy.RoundRobin) {
    this.strategy = strategy;
  }

  /** 添加密钥到池 */
  addKey(key: string): void {
    if (!this.keys.includes(key)) {
      this.keys.push(key);
    }
  }

  /** 从池中移除密钥 */
  removeKey(key: string): void {
    const idx = this.keys.indexOf(key);
    if (idx !== -1) {
      this.keys.splice(idx, 1);
      this.exhausted.delete(key);
      // 调整游标
      if (this.index >= this.keys.length) {
        this.index = 0;
      }
    }
  }

  /** 标记密钥已耗尽（跳过） */
  markExhausted(key: string): void {
    this.exhausted.add(key);
  }

  /** 重置密钥耗尽状态 */
  resetExhausted(key: string): void {
    this.exhausted.delete(key);
  }

  /** 查询密钥是否已耗尽 */
  isExhausted(key: string): boolean {
    return this.exhausted.has(key);
  }

  /** 获取下一个可用密钥，无可用则返回 undefined */
  getNext(): string | undefined {
    const available = this.keys.filter((k) => !this.exhausted.has(k));
    if (available.length === 0) return undefined;

    if (this.strategy === RotationStrategy.Random) {
      const pick = Math.floor(Math.random() * available.length);
      return available[pick];
    }

    // Round-Robin：在全部 keys 中找下一个未耗尽的
    const total = this.keys.length;
    for (let i = 0; i < total; i++) {
      const candidate = this.keys[this.index % total];
      this.index = (this.index + 1) % total;
      if (!this.exhausted.has(candidate)) {
        return candidate;
      }
    }
    return undefined;
  }

  /** 活跃（未耗尽）密钥数量 */
  getActiveCount(): number {
    return this.keys.filter((k) => !this.exhausted.has(k)).length;
  }

  /** 密钥总数量 */
  getTotalCount(): number {
    return this.keys.length;
  }
}
