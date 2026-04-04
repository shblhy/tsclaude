import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { minimax, alphabeta } from "./minimax.js";

// Simple game: pick from piles, maximizer wants highest final value
// We model a small binary tree for testing
type GameNode = {
  value?: number;
  children?: GameNode[];
};

function makeEval(node: GameNode): number {
  return node.value ?? 0;
}

function makeChildren(node: GameNode): GameNode[] {
  return node.children ?? [];
}

describe("Minimax", () => {
  it("returns leaf value for terminal node", () => {
    const leaf: GameNode = { value: 5 };
    assert.equal(minimax(leaf, 0, true, makeEval, makeChildren), 5);
  });

  it("maximizer picks max child", () => {
    const root: GameNode = {
      children: [{ value: 3 }, { value: 7 }, { value: 2 }],
    };
    assert.equal(minimax(root, 1, true, makeEval, makeChildren), 7);
  });

  it("minimizer picks min child", () => {
    const root: GameNode = {
      children: [{ value: 3 }, { value: 7 }, { value: 2 }],
    };
    assert.equal(minimax(root, 1, false, makeEval, makeChildren), 2);
  });

  it("two-level tree", () => {
    const root: GameNode = {
      children: [
        { children: [{ value: 3 }, { value: 5 }] },
        { children: [{ value: 2 }, { value: 9 }] },
      ],
    };
    // maximizer chooses between min(3,5)=3 and min(2,9)=2 -> picks 3
    assert.equal(minimax(root, 2, true, makeEval, makeChildren), 3);
  });
});

describe("AlphaBeta", () => {
  it("same result as minimax for maximizer", () => {
    const root: GameNode = {
      children: [
        { children: [{ value: 3 }, { value: 5 }] },
        { children: [{ value: 2 }, { value: 9 }] },
      ],
    };
    assert.equal(alphabeta(root, 2, -Infinity, Infinity, true, makeEval, makeChildren), 3);
  });

  it("same result as minimax for minimizer", () => {
    const root: GameNode = {
      children: [{ value: 3 }, { value: 7 }, { value: 2 }],
    };
    assert.equal(alphabeta(root, 1, -Infinity, Infinity, false, makeEval, makeChildren), 2);
  });

  it("three-level tree", () => {
    const root: GameNode = {
      children: [
        {
          children: [
            { children: [{ value: 3 }, { value: 17 }] },
            { children: [{ value: 2 }, { value: 12 }] },
          ],
        },
        {
          children: [
            { children: [{ value: 15 }] },
            { children: [{ value: 25 }, { value: 0 }] },
          ],
        },
      ],
    };
    const mm = minimax(root, 3, true, makeEval, makeChildren);
    const ab = alphabeta(root, 3, -Infinity, Infinity, true, makeEval, makeChildren);
    assert.equal(ab, mm);
  });
});
