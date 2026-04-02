/**
 * 对话分支管理
 *
 * 允许用户从对话某个点创建分支，探索不同方案路径
 * 类似 git branch 的概念应用到对话流中
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import * as crypto from 'node:crypto';

export interface ForkInfo {
  id: string;
  label: string;
  messageCount: number;
  createdAt: string;
  preview: string;
}

interface StoredFork {
  id: string;
  label: string;
  messages: MessageParam[];
  createdAt: string;
}

export class ConversationFork {
  private forks = new Map<string, StoredFork>();

  /**
   * 从当前消息列表创建一个分支（快照）
   * 返回分支 ID
   */
  create(messages: MessageParam[], label: string): string {
    const id = crypto.randomUUID().slice(0, 8);
    // 深拷贝消息
    const snapshot = JSON.parse(JSON.stringify(messages)) as MessageParam[];

    this.forks.set(id, {
      id,
      label,
      messages: snapshot,
      createdAt: new Date().toISOString(),
    });

    return id;
  }

  /**
   * 列出所有分支
   */
  list(): ForkInfo[] {
    return [...this.forks.values()].map(f => ({
      id: f.id,
      label: f.label,
      messageCount: f.messages.length,
      createdAt: f.createdAt,
      preview: this.getPreview(f.messages),
    }));
  }

  /**
   * 切换到指定分支，返回该分支的消息副本
   * 返回 null 表示分支不存在
   */
  switchTo(id: string): MessageParam[] | null {
    const fork = this.forks.get(id);
    if (!fork) return null;
    return JSON.parse(JSON.stringify(fork.messages)) as MessageParam[];
  }

  /**
   * 删除分支
   */
  remove(id: string): boolean {
    return this.forks.delete(id);
  }

  /** 获取分支的预览文本 */
  private getPreview(messages: MessageParam[]): string {
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (typeof msg.content === 'string') {
        return msg.content.slice(0, 60);
      }
    }
    return '';
  }
}
