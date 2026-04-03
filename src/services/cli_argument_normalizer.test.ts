import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CliArgumentNormalizer } from './cli_argument_normalizer.js';

describe('CliArgumentNormalizer', () => {
  describe('normalizeFlags', () => {
    it('converts --verbose to verbose: true', () => {
      const n = new CliArgumentNormalizer();
      const r = n.normalizeFlags(['--verbose']);
      assert.equal(r.verbose, true);
    });

    it('converts --model claude-3 to model: claude-3', () => {
      const n = new CliArgumentNormalizer();
      const r = n.normalizeFlags(['--model', 'claude-3']);
      assert.equal(r.model, 'claude-3');
    });

    it('converts --no-color to color: false', () => {
      const n = new CliArgumentNormalizer();
      const r = n.normalizeFlags(['--no-color']);
      assert.equal(r.color, false);
    });

    it('handles empty args', () => {
      const n = new CliArgumentNormalizer();
      assert.deepEqual(n.normalizeFlags([]), {});
    });
  });

  describe('splitCommand', () => {
    it('separates slash command from args', () => {
      const n = new CliArgumentNormalizer();
      const r = n.splitCommand('/commit fix bug');
      assert.equal(r.command, '/commit');
      assert.equal(r.args, 'fix bug');
    });

    it('returns empty args when no args', () => {
      const n = new CliArgumentNormalizer();
      const r = n.splitCommand('/help');
      assert.equal(r.command, '/help');
      assert.equal(r.args, '');
    });

    it('handles non-slash input', () => {
      const n = new CliArgumentNormalizer();
      const r = n.splitCommand('hello world');
      assert.equal(r.command, '');
      assert.equal(r.args, 'hello world');
    });
  });

  describe('parseKeyValue', () => {
    it('parses KEY=VALUE format', () => {
      const n = new CliArgumentNormalizer();
      const r = n.parseKeyValue('FOO=bar');
      assert.deepEqual(r, { key: 'FOO', value: 'bar' });
    });

    it('handles value with equals sign', () => {
      const n = new CliArgumentNormalizer();
      const r = n.parseKeyValue('URL=https://example.com?a=b');
      assert.equal(r?.key, 'URL');
      assert.equal(r?.value, 'https://example.com?a=b');
    });

    it('returns null for no equals', () => {
      const n = new CliArgumentNormalizer();
      assert.equal(n.parseKeyValue('noequals'), null);
    });
  });

  describe('isHelpFlag', () => {
    it('recognizes --help', () => {
      const n = new CliArgumentNormalizer();
      assert.ok(n.isHelpFlag('--help'));
    });

    it('recognizes -h', () => {
      const n = new CliArgumentNormalizer();
      assert.ok(n.isHelpFlag('-h'));
    });

    it('rejects other flags', () => {
      const n = new CliArgumentNormalizer();
      assert.ok(!n.isHelpFlag('--verbose'));
    });
  });
});
