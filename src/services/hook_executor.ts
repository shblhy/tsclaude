/**
 * HookExecutor - Hook 执行器
 * 执行生命周期钩子（shell 命令）
 */
import { spawn } from 'node:child_process';

export interface HookResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

export interface HookOptions {
  timeoutMs?: number;
  env?: Record<string, string>;
  cwd?: string;
}

export class HookExecutor {
  async execute(command: string, options: HookOptions = {}): Promise<HookResult> {
    const { timeoutMs = 30000, env, cwd } = options;
    return new Promise<HookResult>((resolve) => {
      let stdout = '';
      let stderr = '';
      let timedOut = false;

      const proc = spawn('/bin/sh', ['-c', command], {
        env: { ...process.env, ...env },
        cwd,
      });

      proc.stdout.on('data', (data: Buffer) => { stdout += data.toString(); });
      proc.stderr.on('data', (data: Buffer) => { stderr += data.toString(); });

      const timer = setTimeout(() => {
        timedOut = true;
        proc.kill('SIGTERM');
      }, timeoutMs);

      proc.on('close', (code: number | null) => {
        clearTimeout(timer);
        resolve({
          exitCode: code ?? 1,
          stdout,
          stderr,
          timedOut,
        });
      });

      proc.on('error', (err: Error) => {
        clearTimeout(timer);
        resolve({ exitCode: 1, stdout, stderr: err.message, timedOut });
      });
    });
  }
}
