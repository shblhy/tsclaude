import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BridgeOutboundModeController } from './bridge_outbound_mode_controller.ts';

describe('BridgeOutboundModeController', () => {
  describe('isOutboundOnly', () => {
    it('false-by-default', () => {
      const ctrl = new BridgeOutboundModeController();
      assert.equal(ctrl.isOutboundOnly(), false);
    });

    it('true-after-enable', () => {
      const ctrl = new BridgeOutboundModeController();
      ctrl.enableOutboundOnly();
      assert.equal(ctrl.isOutboundOnly(), true);
    });

    it('false-after-disable', () => {
      const ctrl = new BridgeOutboundModeController();
      ctrl.enableOutboundOnly();
      ctrl.disableOutboundOnly();
      assert.equal(ctrl.isOutboundOnly(), false);
    });
  });

  describe('shouldProcessInbound', () => {
    it('processes-all-in-normal-mode', () => {
      const ctrl = new BridgeOutboundModeController();
      assert.equal(ctrl.shouldProcessInbound('query'), true);
      assert.equal(ctrl.shouldProcessInbound('tool_approval'), true);
      assert.equal(ctrl.shouldProcessInbound('interrupt'), true);
    });

    it('only-allows-ping-in-outbound-only-mode', () => {
      const ctrl = new BridgeOutboundModeController();
      ctrl.enableOutboundOnly();
      assert.equal(ctrl.shouldProcessInbound('ping'), true);
      assert.equal(ctrl.shouldProcessInbound('query'), false);
      assert.equal(ctrl.shouldProcessInbound('tool_approval'), false);
    });
  });

  describe('canSendOutbound', () => {
    it('always-true-in-normal-mode', () => {
      const ctrl = new BridgeOutboundModeController();
      assert.equal(ctrl.canSendOutbound('capabilities'), true);
      assert.equal(ctrl.canSendOutbound('tool_use'), true);
    });

    it('always-true-in-outbound-only-mode', () => {
      const ctrl = new BridgeOutboundModeController();
      ctrl.enableOutboundOnly();
      assert.equal(ctrl.canSendOutbound('assistant_message'), true);
      assert.equal(ctrl.canSendOutbound('pong'), true);
    });
  });

  describe('getMode', () => {
    it('returns-full-by-default', () => {
      const ctrl = new BridgeOutboundModeController();
      assert.equal(ctrl.getMode(), 'full');
    });

    it('returns-outbound-only-when-enabled', () => {
      const ctrl = new BridgeOutboundModeController();
      ctrl.enableOutboundOnly();
      assert.equal(ctrl.getMode(), 'outbound-only');
    });
  });
});
