type Status = 'healthy' | 'unhealthy' | 'unknown';

export class HealthChecker {
  private statuses = new Map<string, Status>();

  async checkApi(checkFn: () => Promise<boolean>): Promise<boolean> {
    try {
      return await checkFn();
    } catch {
      return false;
    }
  }

  setStatus(service: string, status: Status): void {
    this.statuses.set(service, status);
  }

  getStatus(service: string): Status {
    return this.statuses.get(service) ?? 'unknown';
  }

  isHealthy(): boolean {
    for (const status of this.statuses.values()) {
      if (status === 'unhealthy') return false;
    }
    return true;
  }

  getAllStatuses(): Record<string, Status> {
    return Object.fromEntries(this.statuses);
  }
}
