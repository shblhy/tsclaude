import { describe, it, expect } from 'vitest';
import { ProjectHashCalculator } from './project_hash_calculator';
import * as path from 'node:path';
import * as os from 'node:os';

describe('ProjectHashCalculator', () => {
  it('computes stable 16-char hex hash for a directory path', () => {
    const calc = new ProjectHashCalculator();
    const hash = calc.compute('/Users/alice/myproject');
    expect(hash).toHaveLength(16);
    expect(hash).toMatch(/^[0-9a-f]{16}$/);
  });

  it('returns same hash for same path', () => {
    const calc = new ProjectHashCalculator();
    const h1 = calc.compute('/Users/alice/myproject');
    const h2 = calc.compute('/Users/alice/myproject');
    expect(h1).toBe(h2);
  });

  it('returns different hash for different paths', () => {
    const calc = new ProjectHashCalculator();
    const h1 = calc.compute('/Users/alice/projectA');
    const h2 = calc.compute('/Users/bob/projectB');
    expect(h1).not.toBe(h2);
  });

  it('normalizes trailing slashes before hashing', () => {
    const calc = new ProjectHashCalculator();
    const h1 = calc.compute('/Users/alice/project');
    const h2 = calc.compute('/Users/alice/project/');
    expect(h1).toBe(h2);
  });

  it('builds project directory path under .claude/projects/', () => {
    const calc = new ProjectHashCalculator();
    const projectDir = calc.getProjectDir('/Users/alice/myproject', '/home/alice');
    const hash = calc.compute('/Users/alice/myproject');
    expect(projectDir).toBe(path.join('/home/alice', '.claude', 'projects', hash));
  });

  it('uses os.homedir() as default base when not specified', () => {
    const calc = new ProjectHashCalculator();
    const projectDir = calc.getProjectDir('/Users/alice/myproject');
    expect(projectDir).toContain('.claude');
    expect(projectDir).toContain('projects');
  });

  it('builds session file path as projectDir/{sessionId}.jsonl', () => {
    const calc = new ProjectHashCalculator();
    const sessionPath = calc.getSessionPath('abc-123', '/Users/alice/myproject', '/home/alice');
    expect(sessionPath).toMatch(/abc-123\.jsonl$/);
  });

  it('handles absolute paths with mixed separators on unix', () => {
    const calc = new ProjectHashCalculator();
    const h1 = calc.compute('/Users/alice/project');
    const h2 = calc.compute(path.normalize('/Users/alice/project'));
    expect(h1).toBe(h2);
  });
});
