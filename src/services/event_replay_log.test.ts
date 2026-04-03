/**
 * EventReplayLog 单元测试
 * TDD: 先写测试
 *
 * 事件回放日志：记录事件序列，支持回放、过滤、时间窗口查询
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventReplayLog } from './event_replay_log.js';

describe('EventReplayLog', () => {
  describe('append / size', () => {
    it('starts empty', () => {
      const log = new EventReplayLog();
      assert.equal(log.size(), 0);
    });

    it('appends events and increments size', () => {
      const log = new EventReplayLog();
      log.append({ type: 'click', payload: 'btn-1' });
      log.append({ type: 'input', payload: 'hello' });
      assert.equal(log.size(), 2);
    });

    it('assigns sequential sequence numbers', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      log.append({ type: 'B', payload: null });
      const events = log.getAll();
      assert.equal(events[0].seq, 0);
      assert.equal(events[1].seq, 1);
    });
  });

  describe('getAll', () => {
    it('returns all events in order', () => {
      const log = new EventReplayLog();
      log.append({ type: 'E1', payload: 1 });
      log.append({ type: 'E2', payload: 2 });
      const all = log.getAll();
      assert.equal(all.length, 2);
      assert.equal(all[0].event.type, 'E1');
      assert.equal(all[1].event.type, 'E2');
    });
  });

  describe('getSince', () => {
    it('returns events after given sequence number', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      log.append({ type: 'B', payload: null });
      log.append({ type: 'C', payload: null });
      const since = log.getSince(1); // from seq 1 onwards
      assert.equal(since.length, 2);
      assert.equal(since[0].event.type, 'B');
      assert.equal(since[1].event.type, 'C');
    });

    it('returns empty array if since is beyond last event', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      assert.equal(log.getSince(10).length, 0);
    });
  });

  describe('filter', () => {
    it('filters events by type', () => {
      const log = new EventReplayLog();
      log.append({ type: 'click', payload: 'A' });
      log.append({ type: 'input', payload: 'B' });
      log.append({ type: 'click', payload: 'C' });
      const clicks = log.filter((e) => e.type === 'click');
      assert.equal(clicks.length, 2);
      assert.ok(clicks.every((e) => e.event.type === 'click'));
    });

    it('returns empty array when no matches', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      assert.equal(log.filter((e) => e.type === 'Z').length, 0);
    });
  });

  describe('replay', () => {
    it('calls handler for each event in order', () => {
      const log = new EventReplayLog();
      log.append({ type: 'X', payload: 1 });
      log.append({ type: 'Y', payload: 2 });
      const received: string[] = [];
      log.replay((entry) => received.push(entry.event.type));
      assert.deepEqual(received, ['X', 'Y']);
    });

    it('replays from given sequence number', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      log.append({ type: 'B', payload: null });
      log.append({ type: 'C', payload: null });
      const received: string[] = [];
      log.replay((e) => received.push(e.event.type), 1);
      assert.deepEqual(received, ['B', 'C']);
    });
  });

  describe('clear', () => {
    it('removes all events', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      log.clear();
      assert.equal(log.size(), 0);
    });

    it('resets sequence counter after clear', () => {
      const log = new EventReplayLog();
      log.append({ type: 'A', payload: null });
      log.clear();
      log.append({ type: 'B', payload: null });
      assert.equal(log.getAll()[0].seq, 0);
    });
  });
});
