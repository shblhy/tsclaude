/**
 * 第5层：基础设施层 - 跨平台原生二进制工具探测
 *
 * 对应 Claude Code 的 platform/ 目录
 * 探测运行环境中可用的原生工具（ripgrep, sandbox-exec, PowerShell等）
 * Claude Code 为6个平台提供原生工具：
 *   arm64-darwin, x64-darwin, arm64-linux, x64-linux, arm64-win32, x64-win32
 */
import * as os from 'node:os';
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface PlatformInfo {
  os: 'darwin' | 'linux' | 'win32' | string;
  arch: 'x64' | 'arm64' | string;
  platformKey: string;
}

export enum NativeTool {
  Ripgrep = 'rg',
  SandboxExec = 'sandbox-exec',
  PowerShell = 'pwsh',
  Git = 'git',
}

/** Claude Code 支持的 6 个平台 */
const SUPPORTED_PLATFORMS = [
  'arm64-darwin',
  'x64-darwin',
  'arm64-linux',
  'x64-linux',
  'arm64-win32',
  'x64-win32',
] as const;

type SupportedPlatform = typeof SUPPORTED_PLATFORMS[number];

export class PlatformNativeToolDetector {
  private readonly _os: string;
  private readonly _arch: string;

  constructor() {
    this._os = process.platform;
    this._arch = process.arch;
  }

  getPlatformInfo(): PlatformInfo {
    return {
      os: this._os,
      arch: this._arch,
      platformKey: this.getPlatformKey(),
    };
  }

  getPlatformKey(): string {
    return `${this._arch}-${this._os}`;
  }

  isSupportedPlatform(key: string): boolean {
    return (SUPPORTED_PLATFORMS as readonly string[]).includes(key);
  }

  getSupportedPlatforms(): string[] {
    return [...SUPPORTED_PLATFORMS];
  }

  isMacOS(): boolean {
    return this._os === 'darwin';
  }

  isWindows(): boolean {
    return this._os === 'win32';
  }

  isLinux(): boolean {
    return this._os === 'linux';
  }

  /**
   * macOS 支持 Apple Sandbox（sandbox-exec），其他平台不支持
   */
  supportsSandbox(): boolean {
    return this.isMacOS();
  }

  /**
   * 返回当前平台的 shell 命令
   */
  getShellCommand(): string {
    if (this.isWindows()) return 'powershell.exe';
    return 'bash';
  }

  /**
   * 检查原生工具是否在当前平台可用
   * 通过查找 PATH 或检查已知位置
   */
  isToolAvailable(tool: NativeTool): boolean {
    if (!this.isSupportedPlatform(this.getPlatformKey())) return false;

    // 特定工具的平台约束
    if (tool === NativeTool.SandboxExec) {
      return this.isMacOS() && this._commandExists('sandbox-exec');
    }
    if (tool === NativeTool.PowerShell) {
      return this.isWindows() || this._commandExists('pwsh');
    }

    return this._commandExists(tool);
  }

  /** 检查命令是否存在于 PATH */
  private _commandExists(cmd: string): boolean {
    const pathDirs = (process.env['PATH'] || '').split(path.delimiter);
    const suffixes = this.isWindows() ? ['.exe', '.cmd', ''] : [''];

    for (const dir of pathDirs) {
      for (const suffix of suffixes) {
        try {
          const fullPath = path.join(dir, cmd + suffix);
          fs.accessSync(fullPath, fs.constants.X_OK);
          return true;
        } catch {
          // 不存在或不可执行
        }
      }
    }
    return false;
  }
}
