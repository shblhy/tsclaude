/**
 * 第3层：业务逻辑层 - Shell 任务执行器
 *
 * 核心职责：
 * - 执行 shell 命令
 * - 捕获 stdout/stderr
 * - 支持超时和取消
 */

import { spawn } from 'child_process';

export interface ShellTaskOptions {
  timeout?: number;
  cwd?: string;
  env?: Record<string, string>;
}

export interface ShellTaskResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface RunOptions {
  signal?: AbortSignal;
}

export class ShellTask {
  constructor(private readonly options: ShellTaskOptions = {}) {}

  async run(command: string, runOptions?: RunOptions): Promise<ShellTaskResult> {
    return new Promise((resolve, reject) => {
      const proc = spawn(command, {
        shell: true,
        cwd: this.options.cwd,
        env: { ...process.env, ...this.options.env },
      });

      let stdout = '';
      let stderr = '';
      let killed = false;

      proc.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      proc.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      proc.on('close', (code) => {
        if (killed) return;
        resolve({ stdout, stderr, exitCode: code ?? 0 });
      });

      proc.on('error', (err) => {
        if (killed) return;
        reject(err);
      });

      // Timeout
      let timeoutId: NodeJS.Timeout | undefined;
      if (this.options.timeout) {
        timeoutId = setTimeout(() => {
          killed = true;
          proc.kill();
          reject(new Error(`Command timeout after ${this.options.timeout}ms`));
        }, this.options.timeout);
      }

      // Abort signal
      if (runOptions?.signal) {
        runOptions.signal.addEventListener('abort', () => {
          killed = true;
          proc.kill();
          if (timeoutId) clearTimeout(timeoutId);
          reject(new Error('Command aborted'));
        });
      }

      // Clear timeout on completion
      proc.on('close', () => {
        if (timeoutId) clearTimeout(timeoutId);
      });
    });
  }
}
