import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { OAuthFlowManager } from './oauth_flow_manager';

describe('OAuthFlowManager', () => {
  it('should generate authorization URL with required params', () => {
    const mgr = new OAuthFlowManager({
      clientId: 'test-client',
      redirectUri: 'https://app.example.com/callback',
      authorizationEndpoint: 'https://auth.example.com/oauth/authorize',
      tokenEndpoint: 'https://auth.example.com/oauth/token',
      scopes: ['read', 'write'],
    });
    const { url, state } = mgr.buildAuthorizationUrl();
    assert.ok(url.includes('client_id=test-client'));
    assert.ok(url.includes('response_type=code'));
    assert.ok(url.includes('scope=read+write') || url.includes('scope=read%20write'));
    assert.ok(url.includes(`state=${state}`));
    assert.ok(state.length >= 16);
  });

  it('should validate state to prevent CSRF', () => {
    const mgr = new OAuthFlowManager({
      clientId: 'c',
      redirectUri: 'https://r.example.com',
      authorizationEndpoint: 'https://a.example.com/auth',
      tokenEndpoint: 'https://a.example.com/token',
      scopes: ['read'],
    });
    const { state } = mgr.buildAuthorizationUrl();
    assert.equal(mgr.validateState(state), true);
    assert.equal(mgr.validateState('wrong-state'), false);
  });

  it('should only allow one state validation (single-use)', () => {
    const mgr = new OAuthFlowManager({
      clientId: 'c',
      redirectUri: 'https://r.example.com',
      authorizationEndpoint: 'https://a.example.com/auth',
      tokenEndpoint: 'https://a.example.com/token',
      scopes: ['read'],
    });
    const { state } = mgr.buildAuthorizationUrl();
    assert.equal(mgr.validateState(state), true);
    assert.equal(mgr.validateState(state), false); // second use is invalid
  });

  it('should generate PKCE code_verifier and code_challenge', () => {
    const mgr = new OAuthFlowManager({
      clientId: 'c',
      redirectUri: 'https://r.example.com',
      authorizationEndpoint: 'https://a.example.com/auth',
      tokenEndpoint: 'https://a.example.com/token',
      scopes: ['read'],
      usePKCE: true,
    });
    const { url, codeVerifier } = mgr.buildAuthorizationUrl();
    assert.ok(url.includes('code_challenge='));
    assert.ok(url.includes('code_challenge_method=S256'));
    assert.ok(codeVerifier !== undefined);
    assert.ok(codeVerifier!.length >= 43);
  });

  it('should report pending state', () => {
    const mgr = new OAuthFlowManager({
      clientId: 'c',
      redirectUri: 'https://r.example.com',
      authorizationEndpoint: 'https://a.example.com/auth',
      tokenEndpoint: 'https://a.example.com/token',
      scopes: ['read'],
    });
    assert.equal(mgr.hasPendingFlow(), false);
    mgr.buildAuthorizationUrl();
    assert.equal(mgr.hasPendingFlow(), true);
  });

  it('should clear pending flow', () => {
    const mgr = new OAuthFlowManager({
      clientId: 'c',
      redirectUri: 'https://r.example.com',
      authorizationEndpoint: 'https://a.example.com/auth',
      tokenEndpoint: 'https://a.example.com/token',
      scopes: ['read'],
    });
    mgr.buildAuthorizationUrl();
    mgr.clearFlow();
    assert.equal(mgr.hasPendingFlow(), false);
  });
});
