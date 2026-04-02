/**
 * 第3层：服务层 - 工作目录管理器
 *
 * 对应 Claude Code 的 src/commands/add-dir/ + utils/permissions/filesystem.ts
 *
 * 核心职责：
 * - 管理主工作目录 + 额外工作目录列表
 * - 验证目录路径（存在性、类型、重复检测）
 * - 判断路径是否在工作空间内（用于权限检查）
 * - 格式化目录列表摘要
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

export type AddDirResult =
  | { success: true }
  | { success: false; reason: 'already_added' | 'already_in_workspace' };

export type ValidateResult =
  | { valid: true; absolutePath: string }
  | { valid: false; reason: 'empty_path' | 'not_found' | 'not_a_directory' };

/**
 * 展开 ~ 为用户主目录，规范化路径
 */
function normalizeDirPath(dirPath: string): string {
  let expanded = dirPath;
  if (expanded.startsWith('~/') || expanded === '~') {
    expanded = path.join(os.homedir(), expanded.slice(1));
  }
  // resolve 会去掉尾部斜杠并规范化
  return path.resolve(expanded);
}

/**
 * 验证目录路径
 */
export function validateDirectory(dirPath: string): ValidateResult {
  if (!dirPath.trim()) {
    return { valid: false, reason: 'empty_path' };
  }

  const absolutePath = normalizeDirPath(dirPath);

  try {
    const stat = fs.statSync(absolutePath);
    if (!stat.isDirectory()) {
      return { valid: false, reason: 'not_a_directory' };
    }
    return { valid: true, absolutePath };
  } catch {
    return { valid: false, reason: 'not_found' };
  }
}

/**
 * 判断 targetPath 是否在 basePath 下（含自身）
 */
function isSubPath(targetPath: string, basePath: string): boolean {
  const normalized = path.resolve(targetPath);
  const base = path.resolve(basePath);
  return normalized === base || normalized.startsWith(base + path.sep);
}

/**
 * 工作目录管理器
 */
export class WorkspaceManager {
  private primaryCwd: string;
  private additionalDirs: string[] = [];

  constructor(primaryCwd: string) {
    this.primaryCwd = path.resolve(primaryCwd);
  }

  /** 获取主工作目录 */
  getPrimaryCwd(): string {
    return this.primaryCwd;
  }

  /** 获取额外工作目录列表 */
  getAdditionalDirs(): string[] {
    return [...this.additionalDirs];
  }

  /** 获取所有工作目录（主 + 额外） */
  getAllDirs(): string[] {
    return [this.primaryCwd, ...this.additionalDirs];
  }

  /** 添加工作目录 */
  addDir(dirPath: string): AddDirResult {
    const normalized = normalizeDirPath(dirPath);

    // 检查是否已在工作空间中（主 cwd 或已添加目录的子路径）
    if (this.isInWorkspace(normalized)) {
      if (this.additionalDirs.includes(normalized)) {
        return { success: false, reason: 'already_added' };
      }
      return { success: false, reason: 'already_in_workspace' };
    }

    this.additionalDirs.push(normalized);
    return { success: true };
  }

  /** 删除额外工作目录（不能删除主 cwd） */
  removeDir(dirPath: string): boolean {
    const normalized = normalizeDirPath(dirPath);
    const idx = this.additionalDirs.indexOf(normalized);
    if (idx === -1) return false;
    this.additionalDirs.splice(idx, 1);
    return true;
  }

  /** 判断路径是否在工作空间内 */
  isInWorkspace(targetPath: string): boolean {
    const normalized = path.resolve(targetPath);
    for (const dir of this.getAllDirs()) {
      if (isSubPath(normalized, dir)) {
        return true;
      }
    }
    return false;
  }

  /** 清除所有额外目录 */
  reset(): void {
    this.additionalDirs = [];
  }

  /** 格式化工作目录摘要 */
  formatSummary(): string {
    const lines: string[] = [];
    lines.push(`工作目录 (${this.getAllDirs().length} 个):`);
    lines.push(`  * ${this.primaryCwd}  (主目录)`);
    for (const dir of this.additionalDirs) {
      lines.push(`    ${dir}`);
    }
    return lines.join('\n');
  }
}
