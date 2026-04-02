/**
 * 第4层：工具层 - Process
 *
 * 核心职责：
 * - 进程执行封装
 */

import { spawn } from 'child_process';

export interface ExecOptions {
  cwd?: string;
  env?: Record<string, string>;
  input?: string;
  timeout?: number;
}

export interface ExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export class ProcessError extends Error {
  constructor(
    message: string,
    public exitCode: number,
    public stdout: string,
    public stderr: string,
  ) {
    super(message);
    this.name = 'ProcessError';
  }
}

export class Process {
  async exec(command: string, options: ExecOptions = {}): Promise<ExecResult> {
    return new Promise((resolve, reject) => {
      const [cmd, ...args] = command.split(' ');
      const proc = spawn(cmd, args, {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        shell: true,
      });

      let stdout = '';
      let stderr = '';
      let timedOut = false;

      const timer = options.timeout
        ? setTimeout(() => {
            timedOut = true;
            proc.kill();
          }, options.timeout)
        : undefined;

      proc.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      proc.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      proc.on('close', (code) => {
        if (timer) clearTimeout(timer);

        if (timedOut) {
          reject(new Error('Process timeout'));
          return;
        }

        const exitCode = code ?? 0;

        if (exitCode !== 0) {
          reject(new ProcessError(`Process exited with code ${exitCode}`, exitCode, stdout, stderr));
        } else {
          resolve({ stdout, stderr, exitCode });
        }
      });

      if (options.input) {
        proc.stdin?.write(options.input);
        proc.stdin?.end();
      }
    });
  }
}
