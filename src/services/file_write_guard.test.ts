import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileWriteGuard } from './file_write_guard.js';

describe('FileWriteGuard', () => {
  describe('isAllowed', () => {
    it('allows writes to non-protected paths', () => {
      const g = new FileWriteGuard();
      assert.ok(g.isAllowed('/home/user/project/src/foo.ts'));
    });

    it('blocks writes to /etc/passwd', () => {
      const g = new FileWriteGuard();
      assert.ok(!g.isAllowed('/etc/passwd'));
    });

    it('blocks writes to /etc/hosts', () => {
      const g = new FileWriteGuard();
      assert.ok(!g.isAllowed('/etc/hosts'));
    });

    it('blocks writes to /root/', () => {
      const g = new FileWriteGuard();
      assert.ok(!g.isAllowed('/root/something'));
    });
  });

  describe('isSensitivePath', () => {
    it('flags /etc/ as sensitive', () => {
      const g = new FileWriteGuard();
      assert.ok(g.isSensitivePath('/etc/config'));
    });

    it('flags /proc/ as sensitive', () => {
      const g = new FileWriteGuard();
      assert.ok(g.isSensitivePath('/proc/1/mem'));
    });

    it('allows normal project paths', () => {
      const g = new FileWriteGuard();
      assert.ok(!g.isSensitivePath('/home/user/project/file.ts'));
    });
  });

  describe('addAllowedRoot', () => {
    it('allows writes under added root', () => {
      const g = new FileWriteGuard(['/etc']);
      g.addAllowedRoot('/etc');
      assert.ok(g.isAllowed('/etc/myconfig'));
    });
  });

  describe('validate', () => {
    it('returns valid for safe path', () => {
      const g = new FileWriteGuard();
      const r = g.validate('/home/user/file.ts');
      assert.ok(r.allowed);
    });

    it('returns denied with reason for dangerous path', () => {
      const g = new FileWriteGuard();
      const r = g.validate('/etc/passwd');
      assert.ok(!r.allowed);
      assert.ok(r.reason && r.reason.length > 0);
    });
  });
});
