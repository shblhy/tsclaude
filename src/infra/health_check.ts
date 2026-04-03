/**
 * 第1层：基础设施层 - HealthCheck
 *
 * 核心职责：
 * - 健康检查
 * - 服务状态监控
 * - 依赖检查
 */

type CheckFn = () => Promise<boolean>;

type Check = {
  fn: CheckFn;
  required: boolean;
};

export type HealthResult = {
  healthy: boolean;
  checks: Record<string, boolean>;
};

export class HealthCheck {
  private checks = new Map<string, Check>();

  register(name: string, fn: CheckFn, required = true): void {
    this.checks.set(name, { fn, required });
  }

  async check(): Promise<HealthResult> {
    const results: Record<string, boolean> = {};
    let healthy = true;

    for (const [name, check] of this.checks) {
      try {
        results[name] = await check.fn();
        if (check.required && !results[name]) {
          healthy = false;
        }
      } catch {
        results[name] = false;
        if (check.required) {
          healthy = false;
        }
      }
    }

    return { healthy, checks: results };
  }
}
