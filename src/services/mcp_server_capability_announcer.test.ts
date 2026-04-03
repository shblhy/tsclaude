import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { McpServerCapabilityAnnouncer } from './mcp_server_capability_announcer.js';

describe('McpServerCapabilityAnnouncer', () => {
  describe('announce', () => {
    it('includes server name in announcement', () => {
      const a = new McpServerCapabilityAnnouncer('my-server', '1.0.0');
      const ann = a.announce();
      assert.equal(ann.name, 'my-server');
    });

    it('includes version', () => {
      const a = new McpServerCapabilityAnnouncer('server', '2.1.0');
      assert.equal(a.announce().version, '2.1.0');
    });

    it('includes registered tools', () => {
      const a = new McpServerCapabilityAnnouncer('server', '1.0.0');
      a.registerTool('readFile', 'Read a file');
      const ann = a.announce();
      assert.ok(ann.tools.some(t => t.name === 'readFile'));
    });

    it('includes empty tools list when none registered', () => {
      const a = new McpServerCapabilityAnnouncer('server', '1.0.0');
      assert.deepEqual(a.announce().tools, []);
    });
  });

  describe('registerTool', () => {
    it('adds tool to registry', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      a.registerTool('myTool', 'does something');
      assert.ok(a.hasTool('myTool'));
    });

    it('does not duplicate on re-register', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      a.registerTool('myTool', 'v1');
      a.registerTool('myTool', 'v2');
      const tools = a.announce().tools;
      assert.equal(tools.filter(t => t.name === 'myTool').length, 1);
    });
  });

  describe('hasTool', () => {
    it('returns false for unregistered tool', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      assert.ok(!a.hasTool('unknown'));
    });

    it('returns true after registration', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      a.registerTool('myTool', 'desc');
      assert.ok(a.hasTool('myTool'));
    });
  });

  describe('buildInitializeResponse', () => {
    it('includes protocolVersion', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      const r = a.buildInitializeResponse();
      assert.ok('protocolVersion' in r);
    });

    it('includes serverInfo', () => {
      const a = new McpServerCapabilityAnnouncer('my-server', '1.0');
      const r = a.buildInitializeResponse();
      assert.equal(r.serverInfo.name, 'my-server');
    });

    it('includes capabilities', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      const r = a.buildInitializeResponse();
      assert.ok('capabilities' in r);
    });
  });

  describe('getToolCount', () => {
    it('returns 0 initially', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      assert.equal(a.getToolCount(), 0);
    });

    it('increments with registrations', () => {
      const a = new McpServerCapabilityAnnouncer('s', '1.0');
      a.registerTool('t1', 'd1');
      a.registerTool('t2', 'd2');
      assert.equal(a.getToolCount(), 2);
    });
  });
});
