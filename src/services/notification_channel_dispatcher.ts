/**
 * NotificationChannelDispatcher - 通知渠道分发器
 *
 * 将系统通知（告警、事件、Hook 通知）分发到多个注册的渠道（终端、Webhook、Slack 等）。
 * 对应 Claude Code 中 Hook `Notification` 事件的分发逻辑。
 */

export type NotificationLevel = 'info' | 'warn' | 'error' | 'success';

export interface NotificationPayload {
  level: NotificationLevel;
  message: string;
  data?: Record<string, unknown>;
}

export type ChannelHandler = (payload: NotificationPayload) => Promise<void>;

export class NotificationChannelDispatcher {
  private channels: Map<string, ChannelHandler> = new Map();
  private _dispatchCount: number = 0;
  private _errorCount: number = 0;

  /** 注册通知渠道 */
  register(name: string, handler: ChannelHandler): void {
    this.channels.set(name, handler);
  }

  /** 注销通知渠道 */
  unregister(name: string): void {
    this.channels.delete(name);
  }

  /** 是否已注册指定渠道 */
  hasChannel(name: string): boolean {
    return this.channels.has(name);
  }

  /** 已注册渠道数量 */
  channelCount(): number {
    return this.channels.size;
  }

  /** 向所有渠道分发通知，失败的渠道不影响其他渠道 */
  async dispatch(payload: NotificationPayload): Promise<void> {
    this._dispatchCount++;
    const tasks = Array.from(this.channels.values()).map(async handler => {
      try {
        await handler(payload);
      } catch {
        this._errorCount++;
      }
    });
    await Promise.all(tasks);
  }

  /** 已分发的通知总次数 */
  dispatchCount(): number {
    return this._dispatchCount;
  }

  /** 渠道抛出异常的累计次数 */
  errorCount(): number {
    return this._errorCount;
  }
}
