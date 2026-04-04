/**
 * Shunting-Yard Algorithm - converts infix expression to RPN (Reverse Polish Notation).
 * Handles +, -, *, /, ^ with correct precedence and associativity.
 * Input tokens must be space-separated.
 */

const PRECEDENCE: Record<string, number> = {
  "+": 1, "-": 1,
  "*": 2, "/": 2,
  "^": 3,
};

const RIGHT_ASSOC = new Set(["^"]);

function isOperator(token: string): boolean {
  return token in PRECEDENCE;
}

export function shuntingYard(expression: string): string[] {
  const tokens = expression.trim().split(/\s+/);
  const output: string[] = [];
  const opStack: string[] = [];

  for (const token of tokens) {
    if (!isNaN(Number(token))) {
      output.push(token);
    } else if (isOperator(token)) {
      while (
        opStack.length > 0 &&
        opStack[opStack.length - 1] !== "(" &&
        isOperator(opStack[opStack.length - 1]) &&
        (
          PRECEDENCE[opStack[opStack.length - 1]] > PRECEDENCE[token] ||
          (PRECEDENCE[opStack[opStack.length - 1]] === PRECEDENCE[token] && !RIGHT_ASSOC.has(token))
        )
      ) {
        output.push(opStack.pop()!);
      }
      opStack.push(token);
    } else if (token === "(") {
      opStack.push(token);
    } else if (token === ")") {
      while (opStack.length > 0 && opStack[opStack.length - 1] !== "(") {
        output.push(opStack.pop()!);
      }
      opStack.pop(); // remove "("
    }
  }

  while (opStack.length > 0) {
    output.push(opStack.pop()!);
  }

  return output;
}

export function evaluateRPN(tokens: string[]): number {
  const stack: number[] = [];
  for (const token of tokens) {
    if (!isNaN(Number(token))) {
      stack.push(Number(token));
    } else {
      const b = stack.pop()!;
      const a = stack.pop()!;
      switch (token) {
        case "+": stack.push(a + b); break;
        case "-": stack.push(a - b); break;
        case "*": stack.push(a * b); break;
        case "/": stack.push(a / b); break;
        case "^": stack.push(Math.pow(a, b)); break;
      }
    }
  }
  return stack[0];
}
