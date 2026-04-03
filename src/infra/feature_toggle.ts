/**
 * 第1层：基础设施层 - FeatureToggle
 *
 * 核心职责：
 * - 特性开关
 * - 灰度发布
 * - A/B 测试
 */

type Feature = {
  enabled: boolean;
  percentage?: number;
  users?: Set<string>;
};

export class FeatureToggle {
  private features = new Map<string, Feature>();

  enable(name: string): void {
    this.features.set(name, { enabled: true });
  }

  disable(name: string): void {
    this.features.delete(name);
  }

  enableForPercentage(name: string, percentage: number): void {
    this.features.set(name, { enabled: true, percentage });
  }

  enableForUsers(name: string, users: string[]): void {
    this.features.set(name, { enabled: true, users: new Set(users) });
  }

  isEnabled(name: string, userId?: string): boolean {
    const feature = this.features.get(name);
    if (!feature) return false;

    if (feature.users && userId) {
      return feature.users.has(userId);
    }

    if (feature.percentage !== undefined && userId) {
      const hash = this.hash(userId);
      return hash % 100 < feature.percentage;
    }

    return feature.enabled;
  }

  list(): string[] {
    return Array.from(this.features.keys());
  }

  private hash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }
}
