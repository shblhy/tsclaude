/**
 * ProjectHashCalculator - 项目哈希计算器
 * 根据工作目录路径生成唯一的 16 位十六进制项目标识符，
 * 用于确定 ~/.claude/projects/{hash}/ 下的会话存储目录
 */
import { createHash } from 'node:crypto';
import * as path from 'node:path';
import * as os from 'node:os';

export class ProjectHashCalculator {
  /**
   * 计算目录路径对应的项目哈希（16 字符 hex）
   */
  compute(cwd: string): string {
    const normalized = path.normalize(cwd).replace(/\/$/, '');
    return createHash('sha256').update(normalized).digest('hex').slice(0, 16);
  }

  /**
   * 返回项目在 .claude/projects/ 下的存储目录路径
   */
  getProjectDir(cwd: string, homeDir?: string): string {
    const base = homeDir ?? os.homedir();
    const hash = this.compute(cwd);
    return path.join(base, '.claude', 'projects', hash);
  }

  /**
   * 返回指定会话文件的完整路径 (.jsonl)
   */
  getSessionPath(sessionId: string, cwd: string, homeDir?: string): string {
    const projectDir = this.getProjectDir(cwd, homeDir);
    return path.join(projectDir, `${sessionId}.jsonl`);
  }
}
