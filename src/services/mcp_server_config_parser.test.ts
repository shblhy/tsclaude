import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { McpServerConfigParser } from "./mcp_server_config_parser.ts";

describe("McpServerConfigParser", () => {
  it("parses stdio server config", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        filesystem: {
          command: "npx",
          args: ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"],
          env: { DEBUG: "1" },
        },
      },
    };
    const servers = p.parse(config);
    assert.equal(servers.length, 1);
    assert.equal(servers[0].name, "filesystem");
    assert.equal(servers[0].transport, "stdio");
    assert.equal(servers[0].command, "npx");
    assert.deepEqual(servers[0].args, ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"]);
  });

  it("parses sse server config", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        remote: { url: "https://mcp.example.com/sse" },
      },
    };
    const servers = p.parse(config);
    assert.equal(servers[0].transport, "sse");
    assert.equal(servers[0].url, "https://mcp.example.com/sse");
  });

  it("parses websocket server config", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        ws: { url: "ws://localhost:8080" },
      },
    };
    const servers = p.parse(config);
    assert.equal(servers[0].transport, "websocket");
  });

  it("returns empty array for missing mcpServers", () => {
    const p = new McpServerConfigParser();
    assert.deepEqual(p.parse({}), []);
    assert.deepEqual(p.parse({ mcpServers: {} }), []);
  });

  it("includes env from server config", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        srv: { command: "node", args: ["server.js"], env: { TOKEN: "abc" } },
      },
    };
    const servers = p.parse(config);
    assert.deepEqual(servers[0].env, { TOKEN: "abc" });
  });

  it("defaults args to empty array when not provided", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        srv: { command: "node" },
      },
    };
    const servers = p.parse(config);
    assert.deepEqual(servers[0].args, []);
  });

  it("getServer returns named server or null", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        filesystem: { command: "npx", args: [] },
      },
    };
    const servers = p.parse(config);
    p.load(servers);
    assert.ok(p.getServer("filesystem") !== null);
    assert.equal(p.getServer("unknown"), null);
  });

  it("serverNames returns all loaded server names", () => {
    const p = new McpServerConfigParser();
    const config = {
      mcpServers: {
        a: { command: "cmd-a" },
        b: { url: "https://b.example.com/sse" },
      },
    };
    p.load(p.parse(config));
    assert.deepEqual(p.serverNames().sort(), ["a", "b"]);
  });
});
