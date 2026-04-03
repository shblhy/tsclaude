import { describe, it, expect } from 'vitest';
import { PathValidator } from './path_validator';

describe('PathValidator', () => {
  const workDir = '/home/user/project';

  describe('isAllowed', () => {
    it('file-inside-workdir', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/home/user/project/src/main.ts')).toBe(true);
    });
    it('workdir-itself', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/home/user/project')).toBe(true);
    });
    it('outside-workdir', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/etc/passwd')).toBe(false);
    });
    it('path-traversal', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/home/user/project/../../etc/passwd')).toBe(false);
    });
    it('empty-path-not-allowed', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('')).toBe(false);
    });
    it('relative-path-not-allowed', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('src/main.ts')).toBe(false);
    });
  });

  describe('sensitive-files', () => {
    it('dotenv-denied', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/home/user/project/.env')).toBe(false);
    });
    it('dotenv-local-denied', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/home/user/project/.env.local')).toBe(false);
    });
    it('dotgit-denied', () => {
      const v = new PathValidator(workDir);
      expect(v.isAllowed('/home/user/project/.git/config')).toBe(false);
    });
  });

  describe('additionalDirs', () => {
    it('allowed-in-extra-dir', () => {
      const v = new PathValidator(workDir, { additionalDirs: ['/tmp/sandbox'] });
      expect(v.isAllowed('/tmp/sandbox/output.txt')).toBe(true);
    });
    it('still-denied-outside-both', () => {
      const v = new PathValidator(workDir, { additionalDirs: ['/tmp/sandbox'] });
      expect(v.isAllowed('/etc/hosts')).toBe(false);
    });
  });

  describe('denyPatterns', () => {
    it('custom-deny-pattern', () => {
      const v = new PathValidator(workDir, { denyPatterns: [/secrets/] });
      expect(v.isAllowed('/home/user/project/secrets/key.txt')).toBe(false);
    });
    it('allowed-when-not-matching', () => {
      const v = new PathValidator(workDir, { denyPatterns: [/secrets/] });
      expect(v.isAllowed('/home/user/project/src/main.ts')).toBe(true);
    });
  });

  describe('disableBuiltinDeny', () => {
    it('allows-env-when-disabled', () => {
      const v = new PathValidator(workDir, { disableBuiltinDeny: true });
      expect(v.isAllowed('/home/user/project/.env')).toBe(true);
    });
  });

  describe('validate', () => {
    it('reason-empty-for-allowed', () => {
      const v = new PathValidator(workDir);
      const r = v.validate('/home/user/project/file.ts');
      expect(r.allowed).toBe(true);
      expect(r.reason).toBe('');
    });
    it('reason-set-for-denied', () => {
      const v = new PathValidator(workDir);
      const r = v.validate('/etc/passwd');
      expect(r.allowed).toBe(false);
      expect(r.reason.length).toBeGreaterThan(0);
    });
  });
});
