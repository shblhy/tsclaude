import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnvironmentVariableSanitizer } from './environment_variable_sanitizer.js';

describe('EnvironmentVariableSanitizer', () => {
  describe('sanitizeName', () => {
    it('accepts valid env var name', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.equal(s.sanitizeName('MY_VAR'), 'MY_VAR');
    });

    it('uppercases name', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.equal(s.sanitizeName('my_var'), 'MY_VAR');
    });

    it('replaces hyphens with underscores', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.equal(s.sanitizeName('my-var'), 'MY_VAR');
    });

    it('removes invalid characters', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.equal(s.sanitizeName('my var!'), 'MY_VAR_');
    });
  });

  describe('isValidName', () => {
    it('accepts uppercase with underscore', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(s.isValidName('MY_VAR'));
    });

    it('rejects name starting with digit', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(!s.isValidName('1VAR'));
    });

    it('rejects empty name', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(!s.isValidName(''));
    });
  });

  describe('sanitizeValue', () => {
    it('passes through normal value', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.equal(s.sanitizeValue('hello world'), 'hello world');
    });

    it('removes null bytes', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(!s.sanitizeValue('hello\x00world').includes('\x00'));
    });
  });

  describe('isDangerousName', () => {
    it('flags PATH as dangerous', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(s.isDangerousName('PATH'));
    });

    it('flags LD_PRELOAD as dangerous', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(s.isDangerousName('LD_PRELOAD'));
    });

    it('does not flag normal vars', () => {
      const s = new EnvironmentVariableSanitizer();
      assert.ok(!s.isDangerousName('MY_API_KEY'));
    });
  });

  describe('filterSafe', () => {
    it('returns only safe variables', () => {
      const s = new EnvironmentVariableSanitizer();
      const env = { MY_VAR: 'safe', PATH: '/bin', LD_PRELOAD: 'lib.so' };
      const safe = s.filterSafe(env);
      assert.ok('MY_VAR' in safe);
      assert.ok(!('PATH' in safe));
      assert.ok(!('LD_PRELOAD' in safe));
    });
  });
});
