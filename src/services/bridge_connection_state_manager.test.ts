import { describe, it, expect } from 'vitest';
import { BridgeConnectionStateManager, type BridgeState } from './bridge_connection_state_manager';

describe('BridgeConnectionStateManager', () => {
  it('starts in disconnected state', () => {
    const mgr = new BridgeConnectionStateManager();
    expect(mgr.state.connected).toBe(false);
    expect(mgr.state.enabled).toBe(false);
    expect(mgr.state.reconnecting).toBe(false);
    expect(mgr.state.sessionActive).toBe(false);
  });

  it('enables bridge with connect URL', () => {
    const mgr = new BridgeConnectionStateManager();
    mgr.enable('wss://claude.ai/bridge?session=abc&token=xyz');
    expect(mgr.state.enabled).toBe(true);
    expect(mgr.state.connectUrl).toBe('wss://claude.ai/bridge?session=abc&token=xyz');
    expect(mgr.state.connected).toBe(false);
  });

  it('marks as connected with session info', () => {
    const mgr = new BridgeConnectionStateManager();
    mgr.enable('wss://example.com/bridge');
    mgr.setConnected('sess-001', 'env-999', 'https://claude.ai/session/sess-001');
    expect(mgr.state.connected).toBe(true);
    expect(mgr.state.sessionId).toBe('sess-001');
    expect(mgr.state.environmentId).toBe('env-999');
    expect(mgr.state.sessionUrl).toBe('https://claude.ai/session/sess-001');
    expect(mgr.state.sessionActive).toBe(true);
  });

  it('marks as reconnecting', () => {
    const mgr = new BridgeConnectionStateManager();
    mgr.enable('wss://example.com');
    mgr.setConnected('s1', 'e1', 'url1');
    mgr.setReconnecting();
    expect(mgr.state.reconnecting).toBe(true);
    expect(mgr.state.connected).toBe(false);
  });

  it('clears reconnecting flag on reconnect success', () => {
    const mgr = new BridgeConnectionStateManager();
    mgr.enable('wss://example.com');
    mgr.setReconnecting();
    mgr.setConnected('s2', 'e2', 'url2');
    expect(mgr.state.reconnecting).toBe(false);
    expect(mgr.state.connected).toBe(true);
  });

  it('disables bridge and resets all state', () => {
    const mgr = new BridgeConnectionStateManager();
    mgr.enable('wss://example.com');
    mgr.setConnected('s1', 'e1', 'url1');
    mgr.disable();
    expect(mgr.state.enabled).toBe(false);
    expect(mgr.state.connected).toBe(false);
    expect(mgr.state.sessionId).toBeUndefined();
    expect(mgr.state.sessionActive).toBe(false);
  });

  it('tracks explicit flag when enabled by user command', () => {
    const mgr = new BridgeConnectionStateManager();
    mgr.enable('wss://example.com', { explicit: true });
    expect(mgr.state.explicit).toBe(true);
  });

  it('returns snapshot of state as plain object', () => {
    const mgr = new BridgeConnectionStateManager();
    const snap = mgr.snapshot();
    expect(snap).toBeTypeOf('object');
    expect('connected' in snap).toBe(true);
  });
});
