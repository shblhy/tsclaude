/**
 * 第4层：工具层 - Path
 *
 * 核心职责：
 * - 路径操作封装
 */

import * as nodePath from 'path';

export class Path {
  join(...paths: string[]): string {
    return nodePath.join(...paths);
  }

  resolve(...paths: string[]): string {
    return nodePath.resolve(...paths);
  }

  basename(path: string, ext?: string): string {
    return nodePath.basename(path, ext);
  }

  dirname(path: string): string {
    return nodePath.dirname(path);
  }

  extname(path: string): string {
    return nodePath.extname(path);
  }

  isAbsolute(path: string): boolean {
    return nodePath.isAbsolute(path);
  }

  normalize(path: string): string {
    return nodePath.normalize(path);
  }

  relative(from: string, to: string): string {
    return nodePath.relative(from, to);
  }
}
