/**
 * 第4层：工具层 - FileSystem
 *
 * 核心职责：
 * - 文件系统操作封装
 */

import { readFile, writeFile, unlink, readdir, mkdir, copyFile, access } from 'fs/promises';

export class FileSystem {
  async read(path: string): Promise<string> {
    return readFile(path, 'utf-8');
  }

  async write(path: string, content: string): Promise<void> {
    await writeFile(path, content, 'utf-8');
  }

  async exists(path: string): Promise<boolean> {
    try {
      await access(path);
      return true;
    } catch {
      return false;
    }
  }

  async delete(path: string): Promise<void> {
    await unlink(path);
  }

  async list(path: string): Promise<string[]> {
    return readdir(path);
  }

  async mkdir(path: string): Promise<void> {
    await mkdir(path, { recursive: true });
  }

  async copy(src: string, dest: string): Promise<void> {
    await copyFile(src, dest);
  }
}
