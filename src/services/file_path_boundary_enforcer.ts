/**
 * FilePathBoundaryEnforcer
 *
 * 对应 Claude Code 的 file_path_boundary_checker.ts
 * 强制工具操作不能越过允许的根目录边界
 * 防止路径遍历攻击（../../etc/passwd 等）
 */
import * as nodePath from 'node:path';

export enum BoundaryViolationReason {
  OUTSIDE_ROOT = 'OUTSIDE_ROOT',
}

export interface BoundaryCheckResult {
  allowed: boolean;
  resolvedPath?: string;
  reason?: BoundaryViolationReason;
}

export class FilePathBoundaryEnforcer {
  private readonly _roots: string[];

  constructor(rootPath: string) {
    this._roots = [nodePath.resolve(rootPath)];
  }

  addRoot(rootPath: string): void {
    const resolved = nodePath.resolve(rootPath);
    if (!this._roots.includes(resolved)) {
      this._roots.push(resolved);
    }
  }

  get roots(): string[] {
    return [...this._roots];
  }

  /** 检查路径是否在某个允许根目录内（含根本身） */
  isAllowed(filePath: string): boolean {
    const resolved = nodePath.resolve(filePath);
    return this._roots.some((root) => this.isWithinRoot(resolved, root));
  }

  /** 详细检查，返回 reason */
  check(filePath: string): BoundaryCheckResult {
    const resolved = nodePath.resolve(filePath);
    if (this.isAllowed(filePath)) {
      return { allowed: true, resolvedPath: resolved };
    }
    return {
      allowed: false,
      resolvedPath: resolved,
      reason: BoundaryViolationReason.OUTSIDE_ROOT,
    };
  }

  /** 返回规范化绝对路径 */
  resolve(filePath: string): string {
    return nodePath.resolve(filePath);
  }

  /** 将相对路径解析为相对于第一个根的绝对路径 */
  resolveRelative(relativePath: string): string {
    return nodePath.resolve(this._roots[0], relativePath);
  }

  private isWithinRoot(resolvedFile: string, root: string): boolean {
    // 必须完全匹配或以 root + sep 开头，防止 /projectX 匹配 /project
    return resolvedFile === root || resolvedFile.startsWith(root + nodePath.sep);
  }
}
