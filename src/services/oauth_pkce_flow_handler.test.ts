import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OAuthPkceFlowHandler } from "./oauth_pkce_flow_handler.ts";

describe("OAuthPkceFlowHandler", () => {
  it("generates code verifier of correct length", () => {
    const h = new OAuthPkceFlowHandler({ clientId: "test-client", redirectUri: "http://localhost:3000/callback" });
    const verifier = h.generateCodeVerifier();
    // PKCE verifier: 43-128 chars, base64url
    assert.ok(verifier.length >= 43);
    assert.ok(verifier.length <= 128);
    assert.ok(/^[A-Za-z0-9\-._~]+$/.test(verifier));
  });

  it("two verifiers are different", () => {
    const h = new OAuthPkceFlowHandler({ clientId: "c", redirectUri: "http://localhost" });
    assert.notEqual(h.generateCodeVerifier(), h.generateCodeVerifier());
  });

  it("generates code challenge from verifier (S256)", async () => {
    const h = new OAuthPkceFlowHandler({ clientId: "c", redirectUri: "http://localhost" });
    const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    const challenge = await h.generateCodeChallenge(verifier);
    assert.equal(typeof challenge, "string");
    // base64url no padding
    assert.ok(!/=/.test(challenge));
  });

  it("builds authorization URL with required params", async () => {
    const h = new OAuthPkceFlowHandler({
      clientId: "my-client",
      redirectUri: "http://localhost:3000/callback",
      authorizationEndpoint: "https://auth.example.com/oauth2/authorize",
    });
    const { url, state, codeVerifier } = await h.buildAuthorizationUrl(["read", "write"]);
    assert.ok(url.includes("client_id=my-client"));
    assert.ok(url.includes("code_challenge_method=S256"));
    assert.ok(url.includes("code_challenge="));
    assert.ok(url.includes("state="));
    assert.ok(url.includes("redirect_uri="));
    assert.equal(typeof state, "string");
    assert.equal(typeof codeVerifier, "string");
  });

  it("builds token exchange request body", () => {
    const h = new OAuthPkceFlowHandler({ clientId: "c", redirectUri: "http://localhost" });
    const body = h.buildTokenRequest({
      code: "auth-code-123",
      codeVerifier: "my-verifier",
    });
    assert.equal(body.get("grant_type"), "authorization_code");
    assert.equal(body.get("code"), "auth-code-123");
    assert.equal(body.get("code_verifier"), "my-verifier");
    assert.equal(body.get("client_id"), "c");
    assert.equal(body.get("redirect_uri"), "http://localhost");
  });

  it("validates redirect URI contains expected state", () => {
    const h = new OAuthPkceFlowHandler({ clientId: "c", redirectUri: "http://localhost" });
    const callback = "http://localhost?code=abc&state=xyz";
    const result = h.parseCallbackUrl(callback);
    assert.equal(result.code, "abc");
    assert.equal(result.state, "xyz");
  });

  it("returns null code for error callbacks", () => {
    const h = new OAuthPkceFlowHandler({ clientId: "c", redirectUri: "http://localhost" });
    const callback = "http://localhost?error=access_denied&error_description=User+denied";
    const result = h.parseCallbackUrl(callback);
    assert.equal(result.code, null);
    assert.ok(result.error?.includes("access_denied"));
  });
});
