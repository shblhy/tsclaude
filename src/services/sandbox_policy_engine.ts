export interface SandboxPolicy {
  allowedReadPaths: string[];
  allowedWritePaths: string[];
  allowNetwork: boolean;
  allowedHosts?: string[];
}

export type SandboxOp =
  | { type: 'read'; path: string }
  | { type: 'write'; path: string }
  | { type: 'network'; url: string };

export interface EvalResult {
  allowed: boolean;
  reason: string;
}

export class SandboxPolicyEngine {
  private policy: SandboxPolicy;

  constructor(policy: SandboxPolicy) {
    this.policy = policy;
  }

  checkRead(path: string): boolean {
    return this.policy.allowedReadPaths.some((allowed) => path.startsWith(allowed));
  }

  checkWrite(path: string): boolean {
    return this.policy.allowedWritePaths.some((allowed) => path.startsWith(allowed));
  }

  checkNetwork(url: string): boolean {
    if (!this.policy.allowNetwork) return false;
    if (!this.policy.allowedHosts || this.policy.allowedHosts.length === 0) return true;
    try {
      const host = new URL(url).hostname;
      return this.policy.allowedHosts.includes(host);
    } catch {
      return false;
    }
  }

  evaluate(op: SandboxOp): EvalResult {
    if (op.type === 'read') {
      const allowed = this.checkRead(op.path);
      return { allowed, reason: allowed ? '' : `Read denied: ${op.path} is outside allowed paths` };
    }
    if (op.type === 'write') {
      const allowed = this.checkWrite(op.path);
      return { allowed, reason: allowed ? '' : `Write denied: ${op.path} is outside allowed write paths` };
    }
    const allowed = this.checkNetwork(op.url);
    return { allowed, reason: allowed ? '' : `Network denied: ${op.url} is not permitted` };
  }

  buildMacOSSandboxProfile(): string {
    const lines: string[] = ['(version 1)', '(deny default)', '(allow file-read-metadata)'];

    for (const p of this.policy.allowedReadPaths) {
      lines.push(`(allow file-read* (subpath "${p}"))`);
    }
    for (const p of this.policy.allowedWritePaths) {
      lines.push(`(allow file-write* (subpath "${p}"))`);
    }

    if (this.policy.allowNetwork) {
      if (this.policy.allowedHosts && this.policy.allowedHosts.length > 0) {
        for (const h of this.policy.allowedHosts) {
          lines.push(`(allow network-outbound (remote host "${h}"))`);
        }
      } else {
        lines.push('(allow network-outbound)');
      }
    }

    return lines.join('\n');
  }
}
