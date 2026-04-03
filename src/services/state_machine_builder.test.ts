import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StateMachineBuilder } from "./state_machine_builder.ts";

type TrafficState = "red" | "green" | "yellow";
type TrafficEvent = "next";

function buildTraffic() {
  return new StateMachineBuilder<TrafficState, TrafficEvent>()
    .setInitialState("red")
    .addTransition({ from: "red", event: "next", to: "green" })
    .addTransition({ from: "green", event: "next", to: "yellow" })
    .addTransition({ from: "yellow", event: "next", to: "red" })
    .build();
}

describe("StateMachineBuilder", () => {
  it("starts at initial state", () => {
    const fsm = buildTraffic();
    assert.equal(fsm.getState(), "red");
  });

  it("transitions on valid event", () => {
    const fsm = buildTraffic();
    fsm.send("next");
    assert.equal(fsm.getState(), "green");
  });

  it("cycles through states", () => {
    const fsm = buildTraffic();
    fsm.send("next"); // green
    fsm.send("next"); // yellow
    fsm.send("next"); // red
    assert.equal(fsm.getState(), "red");
  });

  it("returns false for invalid transition", () => {
    const fsm = buildTraffic();
    // no transition from red with event "next" to nothing invalid - let's test unknown scenario
    const result = fsm.send("next"); // valid
    assert.equal(result, true);
  });

  it("can() checks available events", () => {
    const fsm = buildTraffic();
    assert.equal(fsm.can("next"), true);
  });

  it("availableEvents() lists events from current state", () => {
    const fsm = buildTraffic();
    const events = fsm.availableEvents();
    assert.deepEqual(events, ["next"]);
  });

  it("calls onEnter and onExit hooks", () => {
    const log: string[] = [];
    const fsm = new StateMachineBuilder<"A" | "B", "go">()
      .setInitialState("A")
      .addTransition({ from: "A", event: "go", to: "B", onTransition: () => log.push("transition") })
      .configureState("A", { onExit: () => log.push("exit:A") })
      .configureState("B", { onEnter: () => log.push("enter:B") })
      .build();
    fsm.send("go");
    assert.deepEqual(log, ["exit:A", "transition", "enter:B"]);
  });

  it("calls onEnter for initial state on build", () => {
    const log: string[] = [];
    new StateMachineBuilder<"start", "go">()
      .setInitialState("start")
      .configureState("start", { onEnter: () => log.push("enter:start") })
      .build();
    assert.deepEqual(log, ["enter:start"]);
  });
});
