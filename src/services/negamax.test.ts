import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { negamax, negamaxAB } from "./negamax.js";

type Node = { value?: number; children?: Node[] };
const eval_ = (n: Node, color: number) => color * (n.value ?? 0);
const children_ = (n: Node) => n.children ?? [];

describe("Negamax", () => {
  it("leaf returns evaluated value", () => {
    assert.equal(negamax({ value: 4 }, 0, 1, eval_, children_), 4);
  });

  it("picks best child (maximizer perspective)", () => {
    const root: Node = { children: [{ value: 3 }, { value: 7 }, { value: 1 }] };
    assert.equal(negamax(root, 1, 1, eval_, children_), 7);
  });

  it("two-level: equivalent to minimax", () => {
    const root: Node = {
      children: [
        { children: [{ value: 3 }, { value: 5 }] },
        { children: [{ value: 2 }, { value: 9 }] },
      ],
    };
    // minimax result: max(min(3,5), min(2,9)) = max(3,2) = 3
    assert.equal(negamax(root, 2, 1, eval_, children_), 3);
  });
});

describe("NegamaxAB", () => {
  it("same result as negamax", () => {
    const root: Node = {
      children: [
        { children: [{ value: 3 }, { value: 5 }] },
        { children: [{ value: 2 }, { value: 9 }] },
      ],
    };
    const nm = negamax(root, 2, 1, eval_, children_);
    const ab = negamaxAB(root, 2, -Infinity, Infinity, 1, eval_, children_);
    assert.equal(ab, nm);
  });

  it("three-level consistency", () => {
    const root: Node = {
      children: [
        {
          children: [
            { children: [{ value: 5 }, { value: -3 }] },
            { children: [{ value: 1 }] },
          ],
        },
        {
          children: [
            { children: [{ value: 6 }, { value: 2 }] },
            { children: [{ value: -1 }, { value: 4 }] },
          ],
        },
      ],
    };
    const nm = negamax(root, 3, 1, eval_, children_);
    const ab = negamaxAB(root, 3, -Infinity, Infinity, 1, eval_, children_);
    assert.equal(ab, nm);
  });
});
