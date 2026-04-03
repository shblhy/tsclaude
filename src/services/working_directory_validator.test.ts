import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WorkingDirectoryValidator } from './working_directory_validator.js';

describe('WorkingDirectoryValidator', () => {
  describe('isAbsolute', () => {
    it('recognizes absolute path', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(v.isAbsolute('/home/user'));
    });

    it('rejects relative path', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(!v.isAbsolute('relative/path'));
    });

    it('rejects empty string', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(!v.isAbsolute(''));
    });
  });

  describe('hasTraversal', () => {
    it('detects .. traversal', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(v.hasTraversal('/home/user/../etc'));
    });

    it('detects encoded traversal', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(v.hasTraversal('/home/%2e%2e/etc'));
    });

    it('allows normal paths', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(!v.hasTraversal('/home/user/projects'));
    });
  });

  describe('normalize', () => {
    it('resolves double slashes', () => {
      const v = new WorkingDirectoryValidator();
      assert.equal(v.normalize('/home//user'), '/home/user');
    });

    it('removes trailing slash', () => {
      const v = new WorkingDirectoryValidator();
      assert.equal(v.normalize('/home/user/'), '/home/user');
    });

    it('preserves root', () => {
      const v = new WorkingDirectoryValidator();
      assert.equal(v.normalize('/'), '/');
    });
  });

  describe('isWithinRoot', () => {
    it('accepts path within root', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(v.isWithinRoot('/home/user/project', '/home/user'));
    });

    it('rejects path outside root', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(!v.isWithinRoot('/etc/passwd', '/home/user'));
    });

    it('accepts root itself', () => {
      const v = new WorkingDirectoryValidator();
      assert.ok(v.isWithinRoot('/home/user', '/home/user'));
    });
  });

  describe('validate', () => {
    it('valid absolute path passes', () => {
      const v = new WorkingDirectoryValidator();
      const r = v.validate('/home/user/project');
      assert.ok(r.valid);
    });

    it('relative path fails', () => {
      const v = new WorkingDirectoryValidator();
      const r = v.validate('relative');
      assert.ok(!r.valid);
    });

    it('path with traversal fails', () => {
      const v = new WorkingDirectoryValidator();
      const r = v.validate('/home/../etc');
      assert.ok(!r.valid);
    });
  });
});
