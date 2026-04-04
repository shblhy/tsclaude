/**
 * Pratt Parser (Top-Down Operator Precedence)
 * Elegant recursive descent parser with precedence climbing
 */

export interface NumberNode { type: "number"; value: number; }
export interface BinaryNode { type: "binary"; op: string; left: AstNode; right: AstNode; }
export interface UnaryNode { type: "unary"; op: string; operand: AstNode; }
export type AstNode = NumberNode | BinaryNode | UnaryNode;

interface Token { type: string; value: string; }

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    if (/\s/.test(input[i])) { i++; continue; }
    if (/\d/.test(input[i])) {
      let num = "";
      while (i < input.length && /[\d.]/.test(input[i])) num += input[i++];
      tokens.push({ type: "number", value: num });
    } else if ("+-*/^()".includes(input[i])) {
      tokens.push({ type: input[i], value: input[i] });
      i++;
    } else {
      throw new Error(`Unknown char: ${input[i]}`);
    }
  }
  tokens.push({ type: "eof", value: "" });
  return tokens;
}

// Binding powers: [left, right]
const infixBP: Record<string, [number, number]> = {
  "+": [10, 11],
  "-": [10, 11],
  "*": [20, 21],
  "/": [20, 21],
  "^": [30, 29], // right-associative
};

function parseExpr(tokens: Token[], pos: { i: number }, minBP = 0): AstNode {
  let lhs = parsePrefix(tokens, pos);

  while (true) {
    const tok = tokens[pos.i];
    const bp = infixBP[tok.type];
    if (!bp || bp[0] < minBP) break;
    pos.i++;
    const rhs = parseExpr(tokens, pos, bp[1]);
    lhs = { type: "binary", op: tok.type, left: lhs, right: rhs } as BinaryNode;
  }
  return lhs;
}

function parsePrefix(tokens: Token[], pos: { i: number }): AstNode {
  const tok = tokens[pos.i];
  pos.i++;

  if (tok.type === "number") {
    return { type: "number", value: parseFloat(tok.value) };
  }
  if (tok.type === "-") {
    const operand = parseExpr(tokens, pos, 25); // high precedence for unary
    return { type: "unary", op: "-", operand };
  }
  if (tok.type === "(") {
    const expr = parseExpr(tokens, pos, 0);
    if (tokens[pos.i].type !== ")") throw new Error("Expected )");
    pos.i++;
    return expr;
  }
  throw new Error(`Unexpected token: ${tok.type}`);
}

/**
 * Parse a mathematical expression using Pratt parsing
 * Supports: numbers, +, -, *, /, ^ (right-assoc), unary -, parentheses
 */
export function prattParse(input: string): AstNode {
  const tokens = tokenize(input);
  const pos = { i: 0 };
  const result = parseExpr(tokens, pos, 0);
  if (tokens[pos.i].type !== "eof") throw new Error("Unexpected tokens remaining");
  return result;
}
