/**
 * 第5层：基础设施层 - 平台能力探测器
 *
 * 对应 Claude Code 的 platform/ 层，探测：
 * - 操作系统类型（darwin / linux / win32）
 * - CPU 架构（arm64 / x64）
 * - macOS sandbox-exec 可用性
 * - 容器环境检测（/.dockerenv 或 cgroup）
 * - Docker socket 可用性
 * - Node.js 版本
 *
 * 沙箱模式决策：
 *   auto + darwin + sandbox-exec → sandbox-exec
 *   auto + linux + container     → container-sandbox
 *   otherwise                    → off
 */
import { existsSync } from 'node:fs';
import os from 'node:os';

export interface PlatformCapabilities {
  os: 'darwin' | 'linux' | 'win32' | 'unknown';
  arch: string;
  hasSandboxExec: boolean;
  isContainer: boolean;
  hasDockerSocket: boolean;
  nodeVersion: string;
}

export type SandboxMode = 'off' | 'sandbox-exec' | 'container-sandbox';
export type SandboxSetting = 'off' | 'always' | 'auto' | 'linux-only';

export class PlatformCapabilityDetector {
  /** 探测当前运行环境的平台能力 */
  detect(): PlatformCapabilities {
    const platform = os.platform();
    const osType: PlatformCapabilities['os'] =
      platform === 'darwin' ? 'darwin' :
      platform === 'linux'  ? 'linux'  :
      platform === 'win32'  ? 'win32'  : 'unknown';

    const hasSandboxExec = osType === 'darwin' && existsSync('/usr/bin/sandbox-exec');
    const isContainer = this._detectContainer();
    const hasDockerSocket = existsSync('/var/run/docker.sock');

    return {
      os: osType,
      arch: os.arch(),
      hasSandboxExec,
      isContainer,
      hasDockerSocket,
      nodeVersion: process.version,
    };
  }

  /**
   * 根据平台能力和配置设置决定实际沙箱模式。
   * 若所需能力不可用，降级为 off。
   */
  sandboxMode(caps: PlatformCapabilities, setting: SandboxSetting): SandboxMode {
    if (setting === 'off') return 'off';

    // darwin + sandbox-exec 可用
    if (caps.os === 'darwin' && caps.hasSandboxExec) {
      return 'sandbox-exec';
    }

    // linux + 容器环境
    if ((caps.os === 'linux' || setting === 'linux-only') && caps.isContainer) {
      return 'container-sandbox';
    }

    return 'off';
  }

  /** 生成平台能力摘要字符串（供日志/诊断使用） */
  summary(caps: PlatformCapabilities): string {
    const parts: string[] = [
      `os=${caps.os}`,
      `arch=${caps.arch}`,
      `node=${caps.nodeVersion}`,
      `sandboxExec=${caps.hasSandboxExec}`,
      `container=${caps.isContainer}`,
      `docker=${caps.hasDockerSocket}`,
    ];
    return parts.join(' ');
  }

  /** 检测是否运行在容器内 */
  private _detectContainer(): boolean {
    // Docker 标记文件
    if (existsSync('/.dockerenv')) return true;
    // Kubernetes namespace 文件
    if (existsSync('/run/secrets/kubernetes.io')) return true;
    return false;
  }
}
