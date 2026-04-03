import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SessionIdGenerator } from './session_id_generator.js';

describe('SessionIdGenerator', () => {
  describe('generate', () => {
    it('returns a non-empty string', () => {
      const g = new SessionIdGenerator();
      const id = g.generate();
      assert.ok(id.length > 0);
    });

    it('generates unique ids', () => {
      const g = new SessionIdGenerator();
      const id1 = g.generate();
      const id2 = g.generate();
      assert.notEqual(id1, id2);
    });

    it('generates ids of consistent format', () => {
      const g = new SessionIdGenerator();
      const id = g.generate();
      assert.ok(/^[a-z0-9\-]+$/i.test(id));
    });
  });

  describe('generateWithPrefix', () => {
    it('starts with prefix', () => {
      const g = new SessionIdGenerator();
      const id = g.generateWithPrefix('sess');
      assert.ok(id.startsWith('sess-'));
    });

    it('is unique per call', () => {
      const g = new SessionIdGenerator();
      const id1 = g.generateWithPrefix('sess');
      const id2 = g.generateWithPrefix('sess');
      assert.notEqual(id1, id2);
    });
  });

  describe('isValid', () => {
    it('validates generated id', () => {
      const g = new SessionIdGenerator();
      const id = g.generate();
      assert.ok(g.isValid(id));
    });

    it('rejects empty string', () => {
      const g = new SessionIdGenerator();
      assert.ok(!g.isValid(''));
    });

    it('rejects too short id', () => {
      const g = new SessionIdGenerator();
      assert.ok(!g.isValid('abc'));
    });
  });

  describe('extractTimestamp', () => {
    it('returns a number for timestamped id', () => {
      const g = new SessionIdGenerator();
      const id = g.generateTimestamped();
      const ts = g.extractTimestamp(id);
      assert.ok(typeof ts === 'number');
      assert.ok(ts > 0);
    });

    it('returns null for non-timestamped id', () => {
      const g = new SessionIdGenerator();
      assert.equal(g.extractTimestamp('not-a-ts-id'), null);
    });
  });

  describe('generateTimestamped', () => {
    it('starts with timestamp', () => {
      const g = new SessionIdGenerator();
      const before = Date.now();
      const id = g.generateTimestamped();
      const after = Date.now();
      const ts = g.extractTimestamp(id)!;
      assert.ok(ts >= before && ts <= after);
    });
  });
});
