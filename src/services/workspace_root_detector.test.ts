/**
 * TDD: WorkspaceRootDetector - 工作区根目录探测器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WorkspaceRootDetector, WorkspaceMarker } from './workspace_root_detector.js';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

function makeDir(name: string): string {
  return mkdtempSync(join(tmpdir(), name + '-'));
}

describe('WorkspaceRootDetector', () => {
  it('detects git root via .git directory', () => {
    const root = makeDir('wsroot');
    mkdirSync(join(root, '.git'));
    const sub = join(root, 'src', 'lib');
    mkdirSync(sub, { recursive: true });
    try {
      const detector = new WorkspaceRootDetector();
      const result = detector.detect(sub);
      assert.equal(result?.path, root);
      assert.equal(result?.marker, WorkspaceMarker.Git);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('detects package.json root', () => {
    const root = makeDir('wsroot');
    writeFileSync(join(root, 'package.json'), '{}');
    const sub = join(root, 'src');
    mkdirSync(sub, { recursive: true });
    try {
      const detector = new WorkspaceRootDetector();
      const result = detector.detect(sub);
      assert.equal(result?.path, root);
      assert.equal(result?.marker, WorkspaceMarker.PackageJson);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('prefers git over package.json when both exist', () => {
    const root = makeDir('wsroot');
    mkdirSync(join(root, '.git'));
    writeFileSync(join(root, 'package.json'), '{}');
    const sub = join(root, 'src');
    mkdirSync(sub, { recursive: true });
    try {
      const detector = new WorkspaceRootDetector();
      const result = detector.detect(sub);
      assert.equal(result?.marker, WorkspaceMarker.Git);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('detects pyproject.toml root', () => {
    const root = makeDir('wsroot');
    writeFileSync(join(root, 'pyproject.toml'), '[tool.poetry]');
    const sub = join(root, 'src');
    mkdirSync(sub, { recursive: true });
    try {
      const detector = new WorkspaceRootDetector();
      const result = detector.detect(sub);
      assert.equal(result?.path, root);
      assert.equal(result?.marker, WorkspaceMarker.PyProject);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('returns null when no marker found within maxDepth', () => {
    const root = makeDir('wsroot');
    const deep = join(root, 'a', 'b', 'c');
    mkdirSync(deep, { recursive: true });
    try {
      const detector = new WorkspaceRootDetector({ maxDepth: 2 });
      const result = detector.detect(deep);
      assert.equal(result, null);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('returns the start dir as root if marker found in start dir', () => {
    const root = makeDir('wsroot');
    mkdirSync(join(root, '.git'));
    try {
      const detector = new WorkspaceRootDetector();
      const result = detector.detect(root);
      assert.equal(result?.path, root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('detects go.mod root', () => {
    const root = makeDir('wsroot');
    writeFileSync(join(root, 'go.mod'), 'module example.com/m');
    const sub = join(root, 'cmd');
    mkdirSync(sub, { recursive: true });
    try {
      const detector = new WorkspaceRootDetector();
      const result = detector.detect(sub);
      assert.equal(result?.marker, WorkspaceMarker.GoMod);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
