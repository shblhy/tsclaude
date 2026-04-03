import { describe, it, expect, beforeEach } from 'vitest';
import { DiagnosticsCollector, DiagnosticReport } from './diagnostics_collector.js';

describe('DiagnosticsCollector', () => {
  let collector: DiagnosticsCollector;

  beforeEach(() => {
    collector = new DiagnosticsCollector();
  });

  it('should collect runtime version info', () => {
    const report = collector.collectRuntime();
    expect(report.nodeVersion).toBeTruthy();
    expect(report.platform).toBeTruthy();
    expect(report.arch).toBeTruthy();
  });

  it('should collect memory usage', () => {
    const report = collector.collectMemory();
    expect(report.heapUsedMb).toBeGreaterThan(0);
    expect(report.heapTotalMb).toBeGreaterThan(0);
    expect(report.rssMb).toBeGreaterThan(0);
  });

  it('should add a diagnostic entry', () => {
    collector.addEntry('api', 'connected', 'API connection OK');
    const entries = collector.getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].category).toBe('api');
    expect(entries[0].status).toBe('connected');
  });

  it('should add warning entry', () => {
    collector.addWarning('config', 'Using default config file');
    const entries = collector.getEntries();
    expect(entries[0].level).toBe('warning');
  });

  it('should add error entry', () => {
    collector.addError('auth', 'API key not found');
    const entries = collector.getEntries();
    expect(entries[0].level).toBe('error');
  });

  it('should add info entry by default', () => {
    collector.addEntry('system', 'ok', 'System check passed');
    const entries = collector.getEntries();
    expect(entries[0].level).toBe('info');
  });

  it('should check if report has errors', () => {
    expect(collector.hasErrors()).toBe(false);
    collector.addError('auth', 'No key');
    expect(collector.hasErrors()).toBe(true);
  });

  it('should check if report has warnings', () => {
    expect(collector.hasWarnings()).toBe(false);
    collector.addWarning('config', 'Default used');
    expect(collector.hasWarnings()).toBe(true);
  });

  it('should clear all entries', () => {
    collector.addEntry('a', 'ok', 'test');
    collector.addError('b', 'fail');
    collector.clear();
    expect(collector.getEntries()).toHaveLength(0);
  });

  it('should build a full diagnostic report', () => {
    collector.addEntry('api', 'ok', 'Connected');
    collector.addWarning('config', 'Defaults');
    const report = collector.buildReport();
    expect(report.entries).toHaveLength(2);
    expect(report.hasErrors).toBe(false);
    expect(report.hasWarnings).toBe(true);
    expect(report.runtime).toBeDefined();
    expect(report.memory).toBeDefined();
    expect(report.timestamp).toBeGreaterThan(0);
  });
});
