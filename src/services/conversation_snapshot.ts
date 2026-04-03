/**
 * 第3层：业务逻辑层 - 对话快照管理
 *
 * 核心职责：
 * - 创建对话状态快照
 * - 存储快照元数据
 * - 恢复历史对话状态
 */

import { randomBytes } from 'crypto';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface SnapshotMetadata {
  label?: string;
  tags?: string[];
  createdAt: number;
}

export class ConversationSnapshot {
  private id: string;
  private messages: Message[];
  private metadata: SnapshotMetadata;

  constructor(messages: Message[], metadata?: Partial<SnapshotMetadata>) {
    this.id = `snap_${randomBytes(6).toString('hex')}`;
    this.messages = JSON.parse(JSON.stringify(messages));
    this.metadata = {
      createdAt: Date.now(),
      ...metadata,
    };
  }

  getId(): string {
    return this.id;
  }

  getMessages(): Message[] {
    return [...this.messages];
  }

  getMetadata(): SnapshotMetadata {
    return { ...this.metadata };
  }

  restore(): Message[] {
    return JSON.parse(JSON.stringify(this.messages));
  }
}
