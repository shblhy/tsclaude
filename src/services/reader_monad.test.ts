import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Reader,
  ask,
  asks,
  local,
  runReader,
  mapReader,
  bindReader,
  pureReader,
} from "./reader_monad.js";

interface Config { host: string; port: number; debug: boolean }

describe("ReaderMonad", () => {
  const cfg: Config = { host: "localhost", port: 8080, debug: true };

  it("ask retrieves the whole environment", () => {
    const r = ask<Config>();
    assert.deepEqual(runReader(r, cfg), cfg);
  });

  it("asks projects a field from environment", () => {
    const r = asks<Config, string>((c) => c.host);
    assert.equal(runReader(r, cfg), "localhost");
  });

  it("pureReader returns constant value", () => {
    const r = pureReader<Config, number>(42);
    assert.equal(runReader(r, cfg), 42);
  });

  it("mapReader transforms the result", () => {
    const r = asks<Config, number>((c) => c.port);
    const mapped = mapReader(r, (p) => p * 2);
    assert.equal(runReader(mapped, cfg), 16160);
  });

  it("bindReader chains computations", () => {
    const r = asks<Config, boolean>((c) => c.debug);
    const chained = bindReader(r, (d) =>
      asks<Config, string>((c) => d ? `DEBUG@${c.host}` : c.host)
    );
    assert.equal(runReader(chained, cfg), "DEBUG@localhost");
  });

  it("local runs with modified environment", () => {
    const r = asks<Config, number>((c) => c.port);
    const localized = local(r, (c: Config) => ({ ...c, port: 9999 }));
    assert.equal(runReader(localized, cfg), 9999);
    assert.equal(runReader(r, cfg), 8080); // original unchanged
  });

  it("composes multiple asks", () => {
    const urlReader = bindReader(
      asks<Config, string>((c) => c.host),
      (host) => bindReader(
        asks<Config, number>((c) => c.port),
        (port) => pureReader<Config, string>(`${host}:${port}`)
      )
    );
    assert.equal(runReader(urlReader, cfg), "localhost:8080");
  });
});
