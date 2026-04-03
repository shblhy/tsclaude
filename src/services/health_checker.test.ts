import { describe, it, expect } from 'bun:test';
import { HealthChecker } from './health_checker.js';

describe('HealthChecker', () => {
  it('should check API connectivity', async () => {
    const checker = new HealthChecker();
    const mockCheck = async () => true;
    const result = await checker.checkApi(mockCheck);
    expect(result).toBe(true);
  });

  it('should track service status', () => {
    const checker = new HealthChecker();
    checker.setStatus('mcp-server', 'healthy');
    expect(checker.getStatus('mcp-server')).toBe('healthy');
  });

  it('should return overall health', () => {
    const checker = new HealthChecker();
    checker.setStatus('api', 'healthy');
    checker.setStatus('mcp', 'unhealthy');
    expect(checker.isHealthy()).toBe(false);
  });

  it('should list all statuses', () => {
    const checker = new HealthChecker();
    checker.setStatus('api', 'healthy');
    checker.setStatus('tools', 'healthy');
    const statuses = checker.getAllStatuses();
    expect(statuses).toEqual({ api: 'healthy', tools: 'healthy' });
  });
});
