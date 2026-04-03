import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { WorkspaceDetector } from './workspace_detector.js';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('WorkspaceDetector', () => {
  let tempDir: string;
  let detector: WorkspaceDetector;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workspace-test-'));
    detector = new WorkspaceDetector(tempDir);
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('detects git repository', () => {
    fs.mkdirSync(path.join(tempDir, '.git'));
    expect(detector.isGitRepo()).toBe(true);
  });

  it('returns false for non-git directory', () => {
    expect(detector.isGitRepo()).toBe(false);
  });

  it('detects Node.js project', () => {
    fs.writeFileSync(path.join(tempDir, 'package.json'), '{}');
    expect(detector.getProjectType()).toContain('nodejs');
  });

  it('detects Python project', () => {
    fs.writeFileSync(path.join(tempDir, 'requirements.txt'), '');
    expect(detector.getProjectType()).toContain('python');
  });

  it('detects TypeScript project', () => {
    fs.writeFileSync(path.join(tempDir, 'tsconfig.json'), '{}');
    expect(detector.getProjectType()).toContain('typescript');
  });

  it('returns unknown for empty directory', () => {
    expect(detector.getProjectType()).toEqual(['unknown']);
  });
});
