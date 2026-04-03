/**
 * 第3层：业务逻辑层 - 工作区根目录探测器
 *
 * 从给定目录向上遍历，识别工作区根目录标记文件：
 * - .git        → Git 仓库根
 * - package.json → Node.js 项目根
 * - pyproject.toml / setup.py → Python 项目根
 * - go.mod → Go 模块根
 * - Cargo.toml → Rust 项目根
 *
 * 优先级：Git > 其他标记文件（按发现顺序）
 */
import { existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';

export const enum WorkspaceMarker {
  Git = 'git',
  PackageJson = 'package.json',
  PyProject = 'pyproject.toml',
  SetupPy = 'setup.py',
  GoMod = 'go.mod',
  CargoToml = 'Cargo.toml',
}

export interface WorkspaceRoot {
  path: string;
  marker: WorkspaceMarker;
}

interface Options {
  /** 最大向上遍历深度，默认 20 */
  maxDepth?: number;
}

/** 标记文件检测顺序（优先级高的在前） */
const MARKER_FILES: Array<[string, WorkspaceMarker]> = [
  ['.git', WorkspaceMarker.Git],
  ['package.json', WorkspaceMarker.PackageJson],
  ['pyproject.toml', WorkspaceMarker.PyProject],
  ['setup.py', WorkspaceMarker.SetupPy],
  ['go.mod', WorkspaceMarker.GoMod],
  ['Cargo.toml', WorkspaceMarker.CargoToml],
];

export class WorkspaceRootDetector {
  private readonly maxDepth: number;

  constructor(options: Options = {}) {
    this.maxDepth = options.maxDepth ?? 20;
  }

  /**
   * 从 startDir 向上查找工作区根目录。
   * @returns WorkspaceRoot 若找到，null 若未找到
   */
  detect(startDir: string): WorkspaceRoot | null {
    let current = startDir;
    let depth = 0;

    while (depth < this.maxDepth) {
      for (const [file, marker] of MARKER_FILES) {
        const candidate = join(current, file);
        if (existsSync(candidate)) {
          return { path: current, marker };
        }
      }

      const parent = dirname(current);
      if (parent === current) break; // 已到达文件系统根
      current = parent;
      depth++;
    }

    return null;
  }
}
