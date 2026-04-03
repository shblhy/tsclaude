import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { McpServerHealthProbe } from "./mcp_server_health_probe.js";

describe("McpServerHealthProbe", () => {
  it("starts with no servers registered", () => {
    const probe = new McpServerHealthProbe();
    assert.equal(probe.serverCount, 0);
  });

  it("registers a server", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("git-tools", { transport: "stdio" });
    assert.equal(probe.serverCount, 1);
    assert.equal(probe.isRegistered("git-tools"), true);
  });

  it("isRegistered returns false for unknown server", () => {
    const probe = new McpServerHealthProbe();
    assert.equal(probe.isRegistered("unknown"), false);
  });

  it("markHealthy sets server status to healthy", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("s1", { transport: "sse" });
    probe.markHealthy("s1");
    assert.equal(probe.isHealthy("s1"), true);
  });

  it("markUnhealthy sets server status to unhealthy", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("s1", { transport: "sse" });
    probe.markHealthy("s1");
    probe.markUnhealthy("s1", "connection refused");
    assert.equal(probe.isHealthy("s1"), false);
  });

  it("getLastError returns error message set by markUnhealthy", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("s2", { transport: "stdio" });
    probe.markUnhealthy("s2", "timeout");
    assert.equal(probe.getLastError("s2"), "timeout");
  });

  it("healthyServers returns only healthy server names", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("a", { transport: "stdio" });
    probe.registerServer("b", { transport: "sse" });
    probe.markHealthy("a");
    probe.markUnhealthy("b", "err");
    assert.deepEqual(probe.healthyServers, ["a"]);
  });

  it("unhealthyServers returns only unhealthy server names", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("x", { transport: "stdio" });
    probe.registerServer("y", { transport: "sse" });
    probe.markHealthy("x");
    probe.markUnhealthy("y", "refused");
    assert.deepEqual(probe.unhealthyServers, ["y"]);
  });

  it("new server defaults to unknown health", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("fresh", { transport: "stdio" });
    assert.equal(probe.isHealthy("fresh"), false);
    assert.equal(probe.getLastError("fresh"), undefined);
  });

  it("unregister removes a server", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("rm-me", { transport: "stdio" });
    probe.unregisterServer("rm-me");
    assert.equal(probe.isRegistered("rm-me"), false);
    assert.equal(probe.serverCount, 0);
  });

  it("getTransport returns the registered transport type", () => {
    const probe = new McpServerHealthProbe();
    probe.registerServer("ws-server", { transport: "websocket" });
    assert.equal(probe.getTransport("ws-server"), "websocket");
  });
});
