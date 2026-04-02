/**
 * 第3层：服务层 - WebSocket 客户端
 *
 * 核心职责：
 * - WebSocket 连接管理
 * - 自动重连
 * - 事件处理
 */

import { EventEmitter } from '../infra/event_emitter.js';

export interface WebSocketOptions {
  autoReconnect?: boolean;
  reconnectDelayMs?: number;
  maxReconnectAttempts?: number;
}

type WebSocketEvents = {
  message: [string];
  open: [];
  close: [];
  error: [Error];
  reconnect: [];
};

export class WebSocketClient extends EventEmitter<WebSocketEvents> {
  private ws?: WebSocket;
  private url: string;
  private options: Required<WebSocketOptions>;
  private reconnectAttempts = 0;
  private shouldReconnect = true;

  constructor(url: string, options: WebSocketOptions = {}) {
    super();
    this.url = url;
    this.options = {
      autoReconnect: options.autoReconnect ?? false,
      reconnectDelayMs: options.reconnectDelayMs ?? 1000,
      maxReconnectAttempts: options.maxReconnectAttempts ?? 5,
    };
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.reconnectAttempts = 0;
          this.emit('open');
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.emit('message', event.data);
        };

        this.ws.onerror = (event) => {
          const error = new Error('WebSocket error');
          this.emit('error', error);
          reject(error);
        };

        this.ws.onclose = () => {
          this.emit('close');
          if (this.shouldReconnect && this.options.autoReconnect) {
            this.attemptReconnect();
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  send(data: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    }
  }

  close(): void {
    this.shouldReconnect = false;
    this.ws?.close();
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private async attemptReconnect(): Promise<void> {
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      return;
    }

    this.reconnectAttempts++;
    await new Promise(r => setTimeout(r, this.options.reconnectDelayMs));

    try {
      await this.connect();
      this.emit('reconnect');
    } catch (error) {
      // Reconnect will be attempted again via onclose
    }
  }
}
