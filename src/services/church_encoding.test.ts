import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ChurchNumeral,
  zero, one, two, three,
  toNumber,
  fromNumber,
  succ,
  add,
  mul,
  exp,
  pred,
  isZero,
  ChurchBool,
  churchTrue,
  churchFalse,
  churchAnd,
  churchOr,
  churchNot,
  churchIf,
  toBool,
} from "./church_encoding.js";

describe("ChurchNumerals", () => {
  it("zero encodes 0", () => assert.equal(toNumber(zero), 0));
  it("one encodes 1", () => assert.equal(toNumber(one), 1));
  it("two encodes 2", () => assert.equal(toNumber(two), 2));

  it("succ increments", () => {
    assert.equal(toNumber(succ(zero)), 1);
    assert.equal(toNumber(succ(three)), 4);
  });

  it("fromNumber converts JS number", () => {
    assert.equal(toNumber(fromNumber(7)), 7);
    assert.equal(toNumber(fromNumber(0)), 0);
  });

  it("add two church numerals", () => {
    assert.equal(toNumber(add(two)(three)), 5);
    assert.equal(toNumber(add(zero)(three)), 3);
  });

  it("mul two church numerals", () => {
    assert.equal(toNumber(mul(two)(three)), 6);
    assert.equal(toNumber(mul(zero)(three)), 0);
  });

  it("exp (power)", () => {
    assert.equal(toNumber(exp(two)(three)), 8);  // 2^3
    assert.equal(toNumber(exp(three)(two)), 9);  // 3^2
  });

  it("pred decrements", () => {
    assert.equal(toNumber(pred(three)), 2);
    assert.equal(toNumber(pred(one)), 0);
  });

  it("isZero", () => {
    assert.equal(toBool(isZero(zero)), true);
    assert.equal(toBool(isZero(one)), false);
  });
});

describe("ChurchBooleans", () => {
  it("true selects first", () => {
    assert.equal(churchTrue("yes")("no"), "yes");
  });

  it("false selects second", () => {
    assert.equal(churchFalse("yes")("no"), "no");
  });

  it("and", () => {
    assert.equal(toBool(churchAnd(churchTrue)(churchTrue)), true);
    assert.equal(toBool(churchAnd(churchTrue)(churchFalse)), false);
    assert.equal(toBool(churchAnd(churchFalse)(churchTrue)), false);
  });

  it("or", () => {
    assert.equal(toBool(churchOr(churchFalse)(churchTrue)), true);
    assert.equal(toBool(churchOr(churchFalse)(churchFalse)), false);
  });

  it("not", () => {
    assert.equal(toBool(churchNot(churchTrue)), false);
    assert.equal(toBool(churchNot(churchFalse)), true);
  });

  it("if-then-else", () => {
    assert.equal(churchIf(churchTrue)("then branch")("else branch"), "then branch");
    assert.equal(churchIf(churchFalse)("then branch")("else branch"), "else branch");
  });
});
