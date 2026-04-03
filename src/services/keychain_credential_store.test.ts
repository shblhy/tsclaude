import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KeychainCredentialStore } from "./keychain_credential_store.ts";

describe("KeychainCredentialStore", () => {
  it("stores and retrieves a credential", async () => {
    const store = new KeychainCredentialStore();
    await store.set("test-key", "my-secret-value");
    const val = await store.get("test-key");
    assert.equal(val, "my-secret-value");
  });

  it("returns null for missing key", async () => {
    const store = new KeychainCredentialStore();
    const val = await store.get("nonexistent");
    assert.equal(val, null);
  });

  it("overwrites existing credential on set", async () => {
    const store = new KeychainCredentialStore();
    await store.set("api-key", "old-value");
    await store.set("api-key", "new-value");
    const val = await store.get("api-key");
    assert.equal(val, "new-value");
  });

  it("deletes a credential", async () => {
    const store = new KeychainCredentialStore();
    await store.set("delete-me", "value");
    await store.delete("delete-me");
    const val = await store.get("delete-me");
    assert.equal(val, null);
  });

  it("delete of non-existent key is no-op", async () => {
    const store = new KeychainCredentialStore();
    await assert.doesNotReject(() => store.delete("not-there"));
  });

  it("has returns true for existing key", async () => {
    const store = new KeychainCredentialStore();
    await store.set("check-me", "val");
    assert.equal(await store.has("check-me"), true);
  });

  it("has returns false for missing key", async () => {
    const store = new KeychainCredentialStore();
    assert.equal(await store.has("missing"), false);
  });

  it("lists all stored key names", async () => {
    const store = new KeychainCredentialStore();
    await store.set("k1", "v1");
    await store.set("k2", "v2");
    const keys = await store.keys();
    assert.ok(keys.includes("k1"));
    assert.ok(keys.includes("k2"));
  });

  it("clear removes all credentials", async () => {
    const store = new KeychainCredentialStore();
    await store.set("a", "1");
    await store.set("b", "2");
    await store.clear();
    const keys = await store.keys();
    assert.equal(keys.length, 0);
  });

  it("tracks credential count", async () => {
    const store = new KeychainCredentialStore();
    await store.set("x", "1");
    await store.set("y", "2");
    assert.equal(await store.count(), 2);
  });

  it("count decreases after delete", async () => {
    const store = new KeychainCredentialStore();
    await store.set("p", "1");
    await store.set("q", "2");
    await store.delete("p");
    assert.equal(await store.count(), 1);
  });

  it("reports backend name", () => {
    const store = new KeychainCredentialStore();
    assert.ok(store.backendName.length > 0);
  });
});
