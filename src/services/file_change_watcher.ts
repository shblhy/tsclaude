/**
 * FileChangeWatcher - 文件变更监视器（事件订阅版）
 *
 * 对应 Claude Code 中监听文件系统变更并通知各订阅者的功能。
 * 这是一个纯逻辑层（不调用 fs.watch），通过手动 notify() 触发事件，
 * 便于单元测试和与上层业务解耦。
 */

export type ChangeType = 'created' | 'modified' | 'deleted';

export interface ChangeEvent {
  path: string;
  type: ChangeType;
}

export type ChangeHandler = (event: ChangeEvent) => void;

let tokenCounter = 0;

interface Subscription {
  path: string;
  handler: ChangeHandler;
}

export class FileChangeWatcher {
  private readonly subscriptions = new Map<string, Subscription>();
  // path -> Set of token
  private readonly pathIndex = new Map<string, Set<string>>();

  /**
   * 订阅路径变更事件，返回可用于取消订阅的令牌
   */
  subscribe(path: string, handler: ChangeHandler): string {
    const token = `sub-${++tokenCounter}`;
    this.subscriptions.set(token, { path, handler });
    if (!this.pathIndex.has(path)) {
      this.pathIndex.set(path, new Set());
    }
    this.pathIndex.get(path)!.add(token);
    return token;
  }

  /**
   * 取消订阅
   */
  unsubscribe(token: string): void {
    const sub = this.subscriptions.get(token);
    if (!sub) return;
    this.subscriptions.delete(token);
    this.pathIndex.get(sub.path)?.delete(token);
  }

  /**
   * 手动触发路径变更通知，调用所有订阅该路径的 handler
   */
  notify(path: string, type: ChangeType): void {
    const tokens = this.pathIndex.get(path);
    if (!tokens) return;
    const event: ChangeEvent = { path, type };
    for (const token of tokens) {
      this.subscriptions.get(token)?.handler(event);
    }
  }

  /**
   * 返回指定路径的当前订阅数
   */
  getSubscriptionCount(path: string): number {
    return this.pathIndex.get(path)?.size ?? 0;
  }

  /**
   * 清除所有订阅
   */
  clearAll(): void {
    this.subscriptions.clear();
    this.pathIndex.clear();
  }
}
