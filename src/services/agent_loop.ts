/**
 * 第3层：业务逻辑层 - 代理循环控制器
 *
 * 核心职责：
 * - 控制代理执行循环
 * - 跟踪回合数
 * - 管理循环状态
 */

export interface LoopConfig {
  maxTurns: number;
}

export type LoopStatus = 'idle' | 'running' | 'stopped';

export class AgentLoop {
  private config: LoopConfig;
  private currentTurn = 0;
  private status: LoopStatus = 'idle';

  constructor(config: LoopConfig) {
    this.config = config;
  }

  getCurrentTurn(): number {
    return this.currentTurn;
  }

  incrementTurn(): void {
    this.currentTurn++;
  }

  isMaxTurnsReached(): boolean {
    return this.currentTurn >= this.config.maxTurns;
  }

  canContinue(): boolean {
    return !this.isMaxTurnsReached() && this.status === 'running';
  }

  reset(): void {
    this.currentTurn = 0;
    this.status = 'idle';
  }

  start(): void {
    this.status = 'running';
  }

  stop(): void {
    this.status = 'stopped';
  }

  getStatus(): LoopStatus {
    return this.status;
  }
}
