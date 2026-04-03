export type HookStatus = 'success' | 'block' | 'error' | 'unknown';

export interface HookResult {
  status: HookStatus;
  stdout: string;
  stderr: string;
  blocked: boolean;
  exitCode: number;
}

export class HookExitCodeHandler {
  interpret(code: number): HookStatus {
    if (code === 0) return 'success';
    if (code === 1) return 'block';
    if (code === 2) return 'error';
    return 'unknown';
  }

  shouldBlock(code: number): boolean {
    return code === 1;
  }

  isError(code: number): boolean {
    return code === 2;
  }

  buildResult(exitCode: number, stdout: string, stderr: string): HookResult {
    const status = this.interpret(exitCode);
    return {
      status,
      stdout,
      stderr,
      blocked: this.shouldBlock(exitCode),
      exitCode,
    };
  }

  formatExitCode(code: number): string {
    return `exit(${code}): ${this.interpret(code)}`;
  }
}
