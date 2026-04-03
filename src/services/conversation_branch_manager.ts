/**
 * 第3层：服务层 - 会话分支管理器
 *
 * 对应 Claude Code 的会话 fork 机制（forkContextMessages）
 * 支持从任意消息位置创建分支，管理多分支对话
 */

export interface Message {
  role: string;
  content: string;
}

export interface BranchInfo {
  id: string;
  forkPoint: number;
  messages: Message[];
  createdAt: number;
}

let _counter = 0;
function newId(): string {
  return `branch_${++_counter}_${Date.now()}`;
}

export class ConversationBranchManager {
  private _branches = new Map<string, BranchInfo>();
  private _currentId = 'main';

  constructor() {
    this._branches.set('main', {
      id: 'main',
      forkPoint: 0,
      messages: [],
      createdAt: Date.now(),
    });
  }

  get branchCount(): number {
    return this._branches.size;
  }

  get currentBranchId(): string {
    return this._currentId;
  }

  get branchIds(): string[] {
    return Array.from(this._branches.keys());
  }

  createBranch(messages: Message[], forkPoint: number): string {
    const id = newId();
    this._branches.set(id, {
      id,
      forkPoint,
      messages: messages.slice(0, forkPoint).map(m => ({ ...m })),
      createdAt: Date.now(),
    });
    return id;
  }

  getBranch(id: string): BranchInfo | null {
    return this._branches.get(id) ?? null;
  }

  switchTo(id: string): boolean {
    if (!this._branches.has(id)) return false;
    this._currentId = id;
    return true;
  }

  deleteBranch(id: string): void {
    if (id === 'main') throw new Error('Cannot delete main branch');
    this._branches.delete(id);
    if (this._currentId === id) this._currentId = 'main';
  }

  appendToBranch(id: string, message: Message): void {
    const branch = this._branches.get(id);
    if (!branch) return;
    branch.messages.push({ ...message });
  }
}
