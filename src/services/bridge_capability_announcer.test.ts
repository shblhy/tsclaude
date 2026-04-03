import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BridgeCapabilityAnnouncer } from './bridge_capability_announcer.ts';

describe('BridgeCapabilityAnnouncer', () => {
  describe('buildAnnouncement', () => {
    it('includes-tools-list', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: ['Bash', 'Read'], platform: 'darwin', cwd: '/tmp', version: '1.0' });
      const ann = announcer.buildAnnouncement();
      assert.deepEqual(ann.tools, ['Bash', 'Read']);
    });

    it('includes-platform', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: [], platform: 'linux', cwd: '/tmp', version: '1.0' });
      const ann = announcer.buildAnnouncement();
      assert.equal(ann.platform, 'linux');
    });

    it('includes-cwd', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: [], platform: 'darwin', cwd: '/project', version: '2.0' });
      const ann = announcer.buildAnnouncement();
      assert.equal(ann.cwd, '/project');
    });

    it('includes-version', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: [], platform: 'darwin', cwd: '/tmp', version: '3.0' });
      const ann = announcer.buildAnnouncement();
      assert.equal(ann.version, '3.0');
    });
  });

  describe('addTool', () => {
    it('adds-tool-to-list', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: ['Read'], platform: 'darwin', cwd: '/tmp', version: '1.0' });
      announcer.addTool('Write');
      const ann = announcer.buildAnnouncement();
      assert.ok(ann.tools.includes('Write'));
    });

    it('no-duplicate-tools', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: ['Read'], platform: 'darwin', cwd: '/tmp', version: '1.0' });
      announcer.addTool('Read');
      const ann = announcer.buildAnnouncement();
      const count = ann.tools.filter(t => t === 'Read').length;
      assert.equal(count, 1);
    });
  });

  describe('removeTool', () => {
    it('removes-tool-from-list', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: ['Read', 'Write'], platform: 'darwin', cwd: '/tmp', version: '1.0' });
      announcer.removeTool('Write');
      const ann = announcer.buildAnnouncement();
      assert.ok(!ann.tools.includes('Write'));
    });
  });

  describe('updateCwd', () => {
    it('updates-cwd-in-announcement', () => {
      const announcer = new BridgeCapabilityAnnouncer({ tools: [], platform: 'darwin', cwd: '/old', version: '1.0' });
      announcer.updateCwd('/new');
      const ann = announcer.buildAnnouncement();
      assert.equal(ann.cwd, '/new');
    });
  });
});
