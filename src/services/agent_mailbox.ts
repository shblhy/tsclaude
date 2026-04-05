/**
 * 第3层：服务层 - Agent 邮箱系统
 *
 * 对应 Claude Code 的 mailbox 系统（src/utils/swarm/mailbox.ts）
 * 实现 Agent 间的异步消息传递
 *
 * 存储布局：
 *   {mailboxDir}/
 *   ├── {agentName}/
 *   │   ├── {timestamp}-{id}.json    # 每条消息一个文件
 *   │   └── ...
 *   └── _registry.json              # 已注册的 agent 列表
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import * as crypto from 'node:crypto';

// ────────────────────────────────────────────
// 类型定义
// ────────────────────────────────────────────

export interface MailboxMessage {
  id: string;
  from: string;
  to: string;
  summary: string;
  content: string;
  timestamp: string;
}

export interface SendMessageParams {
  from: string;
  summary: string;
  content: string;
}

export interface AgentMailboxOptions {
  mailboxDir?: string;
}

// ────────────────────────────────────────────
// AgentMailbox 实现
// ────────────────────────────────────────────

const DEFAULT_MAILBOX_DIR = path.join(os.homedir(), '.tsclaude', 'mailbox');

export class AgentMailbox {
  private readonly mailboxDir: string;
  private readonly registeredAgents = new Set<string>();
  private sequenceCounter = 0;

  constructor(options: AgentMailboxOptions = {}) {
    this.mailboxDir = options.mailboxDir ?? DEFAULT_MAILBOX_DIR;
    fs.mkdirSync(this.mailboxDir, { recursive: true });
    this._loadRegistry();
  }

  // ──────────────────────────────────────────
  // Agent 注册
  // ──────────────────────────────────────────

  /** 注册一个 agent（广播时需要知道 agent 列表） */
  registerAgent(name: string): void {
    this.registeredAgents.add(name);
    this._saveRegistry();
  }

  /** 获取已注册的 agent 列表 */
  getRegisteredAgents(): string[] {
    return [...this.registeredAgents];
  }

  // ──────────────────────────────────────────
  // 消息发送
  // ──────────────────────────────────────────

  /** 发送消息给指定 agent */
  async send(to: string, params: SendMessageParams): Promise<MailboxMessage> {
    const msg: MailboxMessage = {
      id: crypto.randomBytes(4).toString('hex'),
      from: params.from,
      to,
      summary: params.summary,
      content: params.content,
      timestamp: new Date().toISOString(),
    };

    const agentDir = path.join(this.mailboxDir, this._sanitizeName(to));
    fs.mkdirSync(agentDir, { recursive: true });

    // 使用零填充的自增序号保证文件名排序与插入顺序一致
    const seq = String(++this.sequenceCounter).padStart(10, '0');
    const filename = `${seq}-${msg.id}.json`;
    fs.writeFileSync(path.join(agentDir, filename), JSON.stringify(msg, null, 2), 'utf8');

    return msg;
  }

  /**
   * 广播消息到所有已注册的 agents（发送者除外）
   */
  async broadcast(from: string, content: string, summary: string): Promise<void> {
    const targets = [...this.registeredAgents].filter(a => a !== from);
    await Promise.all(targets.map(to => this.send(to, { from, summary, content })));
  }

  // ──────────────────────────────────────────
  // 消息读取
  // ──────────────────────────────────────────

  /**
   * 读取指定 agent 的所有消息（非破坏性）
   * 返回按时间戳升序排列的消息列表
   */
  async read(agentName: string): Promise<MailboxMessage[]> {
    const agentDir = path.join(this.mailboxDir, this._sanitizeName(agentName));
    if (!fs.existsSync(agentDir)) return [];

    const files = fs.readdirSync(agentDir)
      .filter(f => f.endsWith('.json'))
      .sort(); // 按文件名（timestamp-id）排序

    const messages: MailboxMessage[] = [];
    for (const file of files) {
      try {
        const raw = fs.readFileSync(path.join(agentDir, file), 'utf8');
        messages.push(JSON.parse(raw) as MailboxMessage);
      } catch {
        // 忽略损坏的文件
      }
    }

    return messages;
  }

  /**
   * 读取并清空指定 agent 的所有消息（破坏性读取）
   */
  async readAndClear(agentName: string): Promise<MailboxMessage[]> {
    const messages = await this.read(agentName);
    const agentDir = path.join(this.mailboxDir, this._sanitizeName(agentName));

    if (fs.existsSync(agentDir)) {
      const files = fs.readdirSync(agentDir).filter(f => f.endsWith('.json'));
      for (const file of files) {
        try {
          fs.unlinkSync(path.join(agentDir, file));
        } catch {
          // 忽略删除失败
        }
      }
    }

    return messages;
  }

  // ──────────────────────────────────────────
  // 私有工具方法
  // ──────────────────────────────────────────

  private _sanitizeName(name: string): string {
    // 只保留安全的文件名字符
    return name.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  private _registryPath(): string {
    return path.join(this.mailboxDir, '_registry.json');
  }

  private _loadRegistry(): void {
    const regPath = this._registryPath();
    if (!fs.existsSync(regPath)) return;

    try {
      const data = JSON.parse(fs.readFileSync(regPath, 'utf8')) as { agents: string[] };
      for (const name of data.agents ?? []) {
        this.registeredAgents.add(name);
      }
    } catch {
      // 忽略损坏的 registry
    }
  }

  private _saveRegistry(): void {
    fs.writeFileSync(
      this._registryPath(),
      JSON.stringify({ agents: [...this.registeredAgents] }, null, 2),
      'utf8'
    );
  }
}
