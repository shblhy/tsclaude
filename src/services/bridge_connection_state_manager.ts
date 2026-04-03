/**
 * BridgeConnectionStateManager - Bridge 连接状态管理器
 * 管理 Claude Code 与 claude.ai Web 界面之间 Bridge 模式的连接状态，
 * 对应 AppState 中 replBridge* 系列字段的聚合管理
 */

export interface BridgeState {
  enabled: boolean;
  explicit: boolean;
  connected: boolean;
  reconnecting: boolean;
  sessionActive: boolean;
  connectUrl: string | undefined;
  sessionUrl: string | undefined;
  sessionId: string | undefined;
  environmentId: string | undefined;
}

export class BridgeConnectionStateManager {
  private _state: BridgeState = {
    enabled: false,
    explicit: false,
    connected: false,
    reconnecting: false,
    sessionActive: false,
    connectUrl: undefined,
    sessionUrl: undefined,
    sessionId: undefined,
    environmentId: undefined,
  };

  get state(): Readonly<BridgeState> {
    return this._state;
  }

  /**
   * 启用 Bridge 模式，设置连接 URL
   */
  enable(connectUrl: string, options?: { explicit?: boolean }): void {
    this._state = {
      ...this._state,
      enabled: true,
      explicit: options?.explicit ?? false,
      connectUrl,
      connected: false,
    };
  }

  /**
   * 连接成功，设置会话信息
   */
  setConnected(sessionId: string, environmentId: string, sessionUrl: string): void {
    this._state = {
      ...this._state,
      connected: true,
      reconnecting: false,
      sessionActive: true,
      sessionId,
      environmentId,
      sessionUrl,
    };
  }

  /**
   * 标记为重连中
   */
  setReconnecting(): void {
    this._state = {
      ...this._state,
      connected: false,
      reconnecting: true,
    };
  }

  /**
   * 禁用 Bridge，重置全部状态
   */
  disable(): void {
    this._state = {
      enabled: false,
      explicit: false,
      connected: false,
      reconnecting: false,
      sessionActive: false,
      connectUrl: undefined,
      sessionUrl: undefined,
      sessionId: undefined,
      environmentId: undefined,
    };
  }

  /**
   * 返回当前状态的浅拷贝
   */
  snapshot(): BridgeState {
    return { ...this._state };
  }
}
