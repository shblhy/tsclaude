/**
 * 第3层：服务层 - QueryGuard 查询生命周期守卫
 *
 * 对应 Claude Code 的 QueryGuard.ts
 *
 * 核心职责：
 * - 同步状态机管理查询生命周期
 * - 防止并发查询（同一时刻只能有一个查询）
 * - 三种状态：idle → dispatching → running → idle
 * - generation 机制处理过期的 finally 块
 * - 基于 Signal 的变更通知
 *
 * 状态转换：
 *   idle → dispatching  (reserve)
 *   dispatching → running  (tryStart)
 *   idle → running  (tryStart, 直接用户提交)
 *   running → idle  (end / forceEnd)
 *   dispatching → idle  (cancelReservation)
 */

import { createSignal } from '../infra/signal.js';

export class QueryGuard {
  private _status: 'idle' | 'dispatching' | 'running' = 'idle';
  private _generation = 0;
  private _changed = createSignal();

  /**
   * 预留守卫（队列处理用）。idle → dispatching。
   * 非 idle 返回 false。
   */
  reserve(): boolean {
    if (this._status !== 'idle') return false;
    this._status = 'dispatching';
    this._notify();
    return true;
  }

  /**
   * 取消预留（队列无内容时）。dispatching → idle。
   */
  cancelReservation(): void {
    if (this._status !== 'dispatching') return;
    this._status = 'idle';
    this._notify();
  }

  /**
   * 开始查询。成功返回 generation 号，已在运行返回 null。
   * 接受 idle（直接提交）和 dispatching（队列路径）两种状态。
   */
  tryStart(): number | null {
    if (this._status === 'running') return null;
    this._status = 'running';
    ++this._generation;
    this._notify();
    return this._generation;
  }

  /**
   * 结束查询。当前 generation 匹配返回 true，
   * 过期返回 false（陈旧的 finally 块应跳过清理）。
   */
  end(generation: number): boolean {
    if (this._generation !== generation) return false;
    if (this._status !== 'running') return false;
    this._status = 'idle';
    this._notify();
    return true;
  }

  /**
   * 强制结束当前查询（忽略 generation）。
   * 递增 generation 使陈旧的 finally 块失效。
   */
  forceEnd(): void {
    if (this._status === 'idle') return;
    this._status = 'idle';
    ++this._generation;
    this._notify();
  }

  /** 是否活跃（dispatching 或 running） */
  get isActive(): boolean {
    return this._status !== 'idle';
  }

  get generation(): number {
    return this._generation;
  }

  /** 订阅状态变更 */
  subscribe = this._changed.subscribe;

  /** 快照（用于 useSyncExternalStore） */
  getSnapshot = (): boolean => {
    return this._status !== 'idle';
  };

  private _notify(): void {
    this._changed.emit();
  }
}
